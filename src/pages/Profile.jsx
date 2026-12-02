import { Bell, HeartHandshake, MapPin, Settings } from 'lucide-react';

export default function Profile() {
  return (
    <div className="form-page profile-page">
      <div className="profile-header">
        <div className="profile-avatar">A</div>
        <div>
          <h1>Ambresh</h1>
          <p>Admin · Pune, Maharashtra, India</p>
        </div>
        <button className="btn btn-outline">Edit Profile</button>
      </div>
      <div className="profile-grid">
        <section className="form-card">
          <h2>Profile Information</h2>
          <div className="form-grid">
            <label>
              Full Name
              <input defaultValue="Ambresh" />
            </label>
            <label>
              Phone
              <input type="tel" defaultValue="7483784428" />
            </label>
            <label className="full">
              Email
              <input type="email" defaultValue="dkambresh@gmail.com" />
            </label>
            <label>
              City
              <input defaultValue="Pune" />
            </label>
            <label>
              State
              <input defaultValue="Maharashtra" />
            </label>
            <label>
              Country
              <input defaultValue="India" />
            </label>
          </div>
          <button className="btn btn-primary form-submit">Save Changes</button>
        </section>
        <aside className="profile-menu">
          <button><HeartHandshake />My Requests</button>
          <button><MapPin />Saved Locations</button>
          <button><Bell />Notifications</button>
          <button><Settings />Settings</button>
        </aside>
      </div>
    </div>
  );
}
