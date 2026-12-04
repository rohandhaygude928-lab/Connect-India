import { useEffect, useState } from 'react';
import { ADMIN_EMAIL, hasRole, useAuth } from './auth.js';
import { CommunityContext } from './community.js';

const ORGANIZATIONS_KEY = 'connect-india-organizations';
const VOLUNTEERS_KEY = 'connect-india-volunteers';
const REQUESTS_KEY = 'connect-india-requests';
const USERS_KEY = 'connect-india-users';
const USERS_UPDATED_EVENT = 'connect-india:users-updated';

function readRecords(key) {
  const stored = window.localStorage.getItem(key);
  if (!stored) return [];

  try {
    const records = JSON.parse(stored);
    if (Array.isArray(records)) {
      return records.filter(record => (
        record
        && typeof record.id === 'string'
        && (typeof record.name === 'string' || (key === REQUESTS_KEY && typeof record.title === 'string'))
        && (typeof record.email === 'string' || (key === REQUESTS_KEY && typeof record.ownerEmail === 'string'))
        && typeof record.createdAt === 'string'
        && Number.isFinite(Date.parse(record.createdAt))
      ));
    }
    console.error(`Stored CONNECT INDIA records for ${key} have an invalid shape; clearing them.`);
  } catch (error) {
    console.error(`Could not read CONNECT INDIA records for ${key}; clearing them.`, error);
  }

  window.localStorage.removeItem(key);
  return [];
}

function readUsers() {
  const stored = window.localStorage.getItem(USERS_KEY);
  if (!stored) return [];
  try {
    const users = JSON.parse(stored);
    return Array.isArray(users) ? users.filter(user => user && typeof user.name === 'string' && typeof user.email === 'string') : [];
  } catch (error) {
    console.error('Could not read CONNECT INDIA account profiles.', error);
    return [];
  }
}

function createId(prefix = '') {
  const value = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return prefix ? `${prefix}-${value}` : value;
}

function cleanList(value) {
  if (Array.isArray(value)) return value.map(item => String(item).trim()).filter(Boolean);
  return typeof value === 'string' ? value.split(',').map(item => item.trim()).filter(Boolean) : [];
}

function activateOrganization(organization) {
  return {
    ...organization,
    status: 'approved',
    verified: true,
    serviceStates: cleanList(organization.serviceStates || organization.state),
    focusAreas: cleanList(organization.focusAreas || organization.services),
  };
}

function updateStoredAccount(email, changes) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers().map(account => (
    account.email.trim().toLowerCase() === normalizedEmail ? { ...account, ...changes } : account
  ));
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  window.dispatchEvent(new CustomEvent(USERS_UPDATED_EVENT));
}

function distanceBetween(first, second) {
  const coordinates = [first.latitude, first.longitude, second.latitude, second.longitude].map(value => (
    String(value ?? '').trim() ? Number(value) : Number.NaN
  ));
  const [lat1, lon1, lat2, lon2] = coordinates;
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Number.POSITIVE_INFINITY;
  const radians = value => value * (Math.PI / 180);
  const deltaLat = radians(lat2 - lat1);
  const deltaLon = radians(lon2 - lon1);
  const a = Math.sin(deltaLat / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function CommunityProvider({ children }) {
  const { user } = useAuth();
  const [organizations, setOrganizations] = useState(() => readRecords(ORGANIZATIONS_KEY).map(activateOrganization));
  const [volunteerApplications, setVolunteerApplications] = useState(() => readRecords(VOLUNTEERS_KEY).map(item => ({
    ...item,
    status: item.status || 'pending',
  })));
  const [requests, setRequests] = useState(() => readRecords(REQUESTS_KEY));
  const [users, setUsers] = useState(readUsers);

  useEffect(() => {
    window.localStorage.setItem(ORGANIZATIONS_KEY, JSON.stringify(organizations));
  }, [organizations]);
  useEffect(() => {
    window.localStorage.setItem(VOLUNTEERS_KEY, JSON.stringify(volunteerApplications));
  }, [volunteerApplications]);
  useEffect(() => {
    window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    volunteerApplications
      .filter(application => application.status !== 'approved')
      .forEach(application => {
        const account = readUsers().find(item => item.email.toLowerCase() === application.email.toLowerCase());
        if (account?.role === 'Volunteer') updateStoredAccount(application.email, { role: 'User', volunteerStatus: application.status });
      });
  }, [volunteerApplications]);

  useEffect(() => {
    function syncRecords(event) {
      if (event.key === ORGANIZATIONS_KEY) setOrganizations(readRecords(ORGANIZATIONS_KEY).map(activateOrganization));
      if (event.key === VOLUNTEERS_KEY) setVolunteerApplications(readRecords(VOLUNTEERS_KEY));
      if (event.key === REQUESTS_KEY) setRequests(readRecords(REQUESTS_KEY));
      if (event.key === USERS_KEY || event.type === USERS_UPDATED_EVENT) setUsers(readUsers());
    }
    window.addEventListener('storage', syncRecords);
    window.addEventListener(USERS_UPDATED_EVENT, syncRecords);
    return () => {
      window.removeEventListener('storage', syncRecords);
      window.removeEventListener(USERS_UPDATED_EVENT, syncRecords);
    };
  }, []);

  function registerOrganization(data) {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim().toLowerCase();
    if (!name || !email) throw new Error('An organization name and contact email are required.');
    const createdAt = new Date().toISOString();
    setOrganizations(current => {
      const existing = current.find(item => item.email.toLowerCase() === email);
      const record = {
        ...existing,
        ...data,
        id: existing?.id || createId('ORG'),
        name,
        email,
        ownerEmail: String(data.ownerEmail || email).trim().toLowerCase(),
        focusAreas: cleanList(data.focusAreas || data.services),
        serviceStates: cleanList(data.serviceStates || data.state),
        reliefReadiness: data.reliefReadiness || 'Available',
        status: 'approved',
        verified: true,
        createdAt: existing?.createdAt || createdAt,
      };
      return existing ? current.map(item => item.id === existing.id ? record : item) : [...current, record];
    });
  }

  function applyForVolunteer(data) {
    if (!user || hasRole(user, 'Admin')) throw new Error('Sign in with a user account before applying.');
    const email = String(user.email || '').trim().toLowerCase();
    const existing = volunteerApplications.find(item => item.email.toLowerCase() === email && item.status !== 'rejected');
    if (existing) throw new Error('A volunteer application for this account is already under review or approved.');
    const application = {
      ...data,
      id: createId('VOL-APP'),
      name: user.name,
      email,
      phone: String(data.phone || user.phone || '').trim(),
      skills: String(data.skills || '').trim(),
      serviceStates: cleanList(data.serviceStates || data.state),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setVolunteerApplications(current => [...current, application]);
    return application;
  }

  function createRequest(data) {
    if (!user || hasRole(user, 'Admin')) throw new Error('Sign in with a user account before submitting a request.');
    const title = String(data.title || data.category || '').trim();
    if (!title) throw new Error('Select a request category.');
    if (!String(data.targetState || '').trim() || !String(data.targetDistrict || '').trim()) {
      throw new Error('A target state and district are required for relief routing.');
    }
    if (data.type === 'fund' && (!Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0)) {
      throw new Error('Enter a valid contribution amount.');
    }
    const request = {
      ...data,
      id: createId('CI'),
      title,
      category: String(data.category || title).trim(),
      ownerEmail: user.email.trim().toLowerCase(),
      requesterName: user.name,
      type: data.type || 'help',
      priority: data.priority || 'Medium',
      status: 'pending',
      assignedOrganizationId: '',
      assignedVolunteerId: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRequests(current => [request, ...current]);
    return request;
  }

  function updateRequest(id, changes) {
    const record = requests.find(item => item.id === id);
    if (!record) throw new Error('The request could not be found.');
    if (!hasRole(user, 'Admin')) {
      if (!record || record.ownerEmail !== user?.email?.toLowerCase()) {
        throw new Error('You are not allowed to update this request.');
      }
      const allowedKeys = Object.keys(changes).filter(key => ['description', 'phone', 'address'].includes(key));
      if (allowedKeys.length !== Object.keys(changes).length) throw new Error('Only request details can be changed by the requester.');
    } else {
      if (record.status === 'pending' && (changes.assignedOrganizationId || changes.assignedVolunteerId || ['assigned', 'in_progress', 'resolved'].includes(changes.status))) {
        throw new Error('Approve the request before assigning responders or changing its response status.');
      }
      const nextOrganizationId = changes.assignedOrganizationId ?? record.assignedOrganizationId;
      const nextVolunteerId = changes.assignedVolunteerId ?? record.assignedVolunteerId;
      const nextStatus = changes.status ?? record.status;
      if (nextStatus === 'assigned' && !nextOrganizationId && !nextVolunteerId) {
        throw new Error('Assign an approved organization or volunteer before marking this request assigned.');
      }
      if (['in_progress', 'resolved'].includes(nextStatus) && !nextOrganizationId && !nextVolunteerId) {
        throw new Error('Assign an approved responder before progressing this request.');
      }
      if (changes.assignedOrganizationId && !getRoutedOrganizations(record).some(item => item.id === changes.assignedOrganizationId)) {
        throw new Error('Choose an approved organization serving the affected state.');
      }
      if (changes.assignedVolunteerId) {
        const volunteer = volunteerApplications.find(item => item.id === changes.assignedVolunteerId && item.status === 'approved');
        const targetState = String(record.targetState || '').toLowerCase();
        if (!volunteer || !volunteer.serviceStates?.some(stateName => stateName.toLowerCase() === targetState) && volunteer.state?.toLowerCase() !== targetState) {
          throw new Error('Choose an approved volunteer serving the affected state.');
        }
      }
    }
    setRequests(current => current.map(item => item.id === id
      ? { ...item, ...changes, updatedAt: new Date().toISOString() }
      : item));
  }

  function reviewRequest(id, status) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can review requests.');
    if (!['approved', 'rejected'].includes(status)) throw new Error('Unsupported request review decision.');
    const request = requests.find(item => item.id === id);
    if (!request || request.status !== 'pending') throw new Error('Only pending requests can be reviewed.');
    const reviewedAt = new Date().toISOString();
    setRequests(current => current.map(item => item.id === id
      ? { ...item, status, approvedAt: status === 'approved' ? reviewedAt : '', updatedAt: reviewedAt }
      : item));
  }

  function acceptRoutedRequest(id) {
    if (!hasRole(user, 'NGO')) throw new Error('Only organization accounts can accept routed requests.');
    const organization = organizations.find(item => item.ownerEmail === user.email.toLowerCase());
    const request = requests.find(item => item.id === id);
    if (!organization || !request || request.status !== 'approved' || request.assignedOrganizationId) {
      throw new Error('This request is not available for assignment.');
    }
    if (!getRoutedOrganizations(request).some(item => item.id === organization.id)) {
      throw new Error('This request is outside your approved service area.');
    }
    setRequests(current => current.map(item => item.id === id
      ? { ...item, assignedOrganizationId: organization.id, status: 'assigned', updatedAt: new Date().toISOString() }
      : item));
  }

  function updateResponderRequest(id, status) {
    if (!['in_progress', 'resolved'].includes(status)) throw new Error('Unsupported response status.');
    const request = requests.find(item => item.id === id);
    if (!request) throw new Error('The request could not be found.');
    const isAssignedOrganization = hasRole(user, 'NGO')
      && request.assignedOrganizationId
      && organizations.some(item => item.id === request.assignedOrganizationId && item.ownerEmail === user.email.toLowerCase());
    const isAssignedVolunteer = hasRole(user, 'Volunteer')
      && (request.assignedVolunteerEmail === user.email.toLowerCase()
        || volunteerApplications.some(item => item.id === request.assignedVolunteerId && item.email === user.email.toLowerCase() && item.status === 'approved'));
    if (!isAssignedOrganization && !isAssignedVolunteer) {
      throw new Error('Only the assigned approved responder can update this request.');
    }
    setRequests(current => current.map(item => item.id === id
      ? { ...item, status, updatedAt: new Date().toISOString() }
      : item));
  }

  function deleteRequest(id) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can delete a request.');
    setRequests(current => current.filter(item => item.id !== id));
  }

  function cancelRequest(id) {
    const request = requests.find(item => item.id === id);
    if (!request || request.ownerEmail !== user?.email?.toLowerCase()) {
      throw new Error('You are not allowed to cancel this request.');
    }
    if (!['pending', 'approved'].includes(request.status)) {
      throw new Error('This request can no longer be cancelled.');
    }
    setRequests(current => current.map(item => item.id === id
      ? { ...item, status: 'cancelled', updatedAt: new Date().toISOString() }
      : item));
  }

  function updateOrganization(id, changes) {
    const record = organizations.find(item => item.id === id);
    if (!record) return;
    if (!hasRole(user, 'Admin') && record.ownerEmail !== user?.email?.toLowerCase()) {
      throw new Error('You are not allowed to update this organization.');
    }
    const safeChanges = hasRole(user, 'Admin')
      ? changes
      : Object.fromEntries(Object.entries(changes).filter(([key]) => !['status', 'verified', 'ownerEmail'].includes(key)));
    setOrganizations(current => current.map(item => item.id === id ? { ...item, ...safeChanges } : item));
  }

  function deleteOrganization(id) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can delete an organization.');
    const organization = organizations.find(item => item.id === id);
    setOrganizations(current => current.filter(item => item.id !== id));
    setRequests(current => current.map(item => item.assignedOrganizationId === id
      ? { ...item, assignedOrganizationId: '', status: item.assignedVolunteerId ? 'assigned' : 'approved' }
      : item));
    if (organization) {
      updateStoredAccount(organization.ownerEmail || organization.email, { organizationStatus: 'deleted' });
    }
  }

  function reviewVolunteerApplication(id, status) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can review volunteer applications.');
    if (!['approved', 'rejected'].includes(status)) throw new Error('Unsupported volunteer review decision.');
    const application = volunteerApplications.find(item => item.id === id);
    if (!application) return;
    const approved = status === 'approved';
    const volunteerId = application.volunteerId || (approved ? createId('CI-VOL') : '');
    setVolunteerApplications(current => current.map(item => item.id === id
      ? { ...item, status, volunteerId: approved ? volunteerId : item.volunteerId || '', reviewedAt: new Date().toISOString() }
      : item));
    updateStoredAccount(application.email, { role: approved ? 'Volunteer' : 'User', volunteerStatus: status, volunteerId });
  }

  function deleteVolunteerApplication(id) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can delete volunteer applications.');
    const application = volunteerApplications.find(item => item.id === id);
    setVolunteerApplications(current => current.filter(item => item.id !== id));
    setRequests(current => current.map(item => item.assignedVolunteerId === id || item.assignedVolunteerEmail === application?.email
      ? { ...item, assignedVolunteerId: '', assignedVolunteerEmail: '', status: item.assignedOrganizationId ? 'assigned' : 'approved' }
      : item));
    if (application) updateStoredAccount(application.email, { role: 'User', volunteerStatus: 'deleted', volunteerId: '' });
  }

  function deleteUser(email) {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can delete user profiles.');
    const normalizedEmail = email.trim().toLowerCase();
    const organizationIds = organizations.filter(item => item.ownerEmail === normalizedEmail || item.email === normalizedEmail).map(item => item.id);
    const accounts = readUsers().filter(item => item.email.trim().toLowerCase() !== normalizedEmail);
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
    window.dispatchEvent(new CustomEvent(USERS_UPDATED_EVENT));
    setOrganizations(current => current.filter(item => item.ownerEmail !== normalizedEmail && item.email !== normalizedEmail));
    setVolunteerApplications(current => current.filter(item => item.email !== normalizedEmail));
    setRequests(current => current.filter(item => item.ownerEmail !== normalizedEmail).map(item => {
      const removeOrganization = organizationIds.includes(item.assignedOrganizationId);
      const removeVolunteer = item.assignedVolunteerEmail === normalizedEmail
        || volunteerApplications.some(application => application.email === normalizedEmail && application.id === item.assignedVolunteerId);
      if (!removeOrganization && !removeVolunteer) return item;
      const assignedOrganizationId = removeOrganization ? '' : item.assignedOrganizationId;
      const assignedVolunteerId = removeVolunteer ? '' : item.assignedVolunteerId;
      return {
        ...item,
        assignedOrganizationId,
        assignedVolunteerId,
        assignedVolunteerEmail: removeVolunteer ? '' : item.assignedVolunteerEmail,
        status: assignedOrganizationId || assignedVolunteerId ? 'assigned' : 'approved',
      };
    }));
  }

  function resetTestData() {
    if (!hasRole(user, 'Admin')) throw new Error('Only an administrator can reset test data.');
    const adminProfiles = readUsers().filter(account => (
      account.email.trim().toLowerCase() === ADMIN_EMAIL
      && account.name.trim().toLowerCase() === 'ambresh'
      && String(account.role).trim().toLowerCase() === 'admin'
    ));
    window.localStorage.setItem(USERS_KEY, JSON.stringify(adminProfiles));
    window.localStorage.removeItem(ORGANIZATIONS_KEY);
    window.localStorage.removeItem(VOLUNTEERS_KEY);
    window.localStorage.removeItem(REQUESTS_KEY);
    window.dispatchEvent(new CustomEvent(USERS_UPDATED_EVENT));
    setUsers(adminProfiles);
    setOrganizations([]);
    setVolunteerApplications([]);
    setRequests([]);
  }

  function getRoutedOrganizations(request) {
    const targetState = String(request.targetState || request.state || '').trim().toLowerCase();
    const targetDistrict = String(request.targetDistrict || request.district || '').trim().toLowerCase();
    if (!targetState) return [];
    return organizations
      .filter(organization => (
        cleanList(organization.serviceStates).some(state => state.toLowerCase() === targetState)
        || String(organization.state || '').trim().toLowerCase() === targetState
      ))
      .sort((left, right) => {
        const districtMatch = item => String(item.district || '').trim().toLowerCase() === targetDistrict ? 0 : 1;
        const districtDifference = districtMatch(left) - districtMatch(right);
        return districtDifference || distanceBetween(left, request) - distanceBetween(right, request);
      });
  }

  function getOrganizationRequests(organization) {
    const routedIds = new Set(requests
      .filter(request => request.status === 'approved')
      .filter(request => getRoutedOrganizations(request).some(item => item.id === organization.id))
      .map(request => request.id));
    return requests.filter(request => (
      !['rejected', 'cancelled'].includes(request.status)
      && (request.assignedOrganizationId === organization.id
        || (routedIds.has(request.id) && !request.assignedOrganizationId))
    ));
  }

  function getVolunteerTasks(volunteer) {
    return requests.filter(request => !['rejected', 'cancelled'].includes(request.status)
      && (request.assignedVolunteerId === volunteer.id || request.assignedVolunteerEmail === volunteer.email));
  }

  const approvedVolunteers = volunteerApplications.filter(item => item.status === 'approved');
  const value = {
    organizations,
    volunteerApplications,
    volunteers: approvedVolunteers,
    requests,
    users,
    registerOrganization,
    registerVolunteer: applyForVolunteer,
    applyForVolunteer,
    createRequest,
    updateRequest,
    reviewRequest,
    acceptRoutedRequest,
    updateResponderRequest,
    deleteRequest,
    cancelRequest,
    updateOrganization,
    deleteOrganization,
    reviewVolunteerApplication,
    deleteVolunteerApplication,
    deleteUser,
    resetTestData,
    getRoutedOrganizations,
    getOrganizationRequests,
    getVolunteerTasks,
  };

  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}
