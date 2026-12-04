import { useState } from 'react';
import { Download, Printer, Upload } from 'lucide-react';
import connectIndiaLogo from '../assets/connect-india-logo.png';

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const MAX_PHOTO_EDGE = 640;
const ACCEPTED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The image could not be loaded.'));
    image.src = source;
  });
}

async function preparePhoto(file) {
  if (!ACCEPTED_PHOTO_TYPES.has(String(file.type).toLowerCase())) {
    throw new Error('Choose a JPG, PNG, or WEBP image.');
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error('Choose an image smaller than 3 MB.');
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(imageUrl);
    const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo processing is unavailable in this browser.');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function fitText(context, value, maxWidth) {
  let text = String(value || '');
  if (context.measureText(text).width <= maxWidth) return text;
  while (text.length && context.measureText(`${text}...`).width > maxWidth) {
    text = text.slice(0, -1);
  }
  return `${text.trimEnd()}...`;
}

function drawCoverImage(context, image, x, y, size) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;

  if (imageRatio > 1) {
    sourceWidth = image.naturalHeight;
    sourceX = (image.naturalWidth - sourceWidth) / 2;
  } else if (imageRatio < 1) {
    sourceHeight = image.naturalWidth;
    sourceY = (image.naturalHeight - sourceHeight) / 2;
  }

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    size,
    size,
  );
}

function drawCircularImage(context, image, x, y, size) {
  context.save();
  context.beginPath();
  context.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  context.clip();
  drawCoverImage(context, image, x, y, size);
  context.restore();
}

async function makePng(canvas) {
  if (typeof canvas.toBlob !== 'function') {
    return fetch(canvas.toDataURL('image/png')).then(response => response.blob());
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('The ID card image could not be created.'));
    }, 'image/png');
  });
}

async function renderIdCard({
  name,
  role,
  email,
  phone,
  identifier,
  identifierLabel,
  representative,
  region,
  readiness,
  photo,
}) {
  const [logoImage, photoImage] = await Promise.all([
    loadImage(connectIndiaLogo),
    photo ? loadImage(photo) : Promise.resolve(null),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 700;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image export is unavailable in this browser.');

  drawRoundedRect(context, 0, 0, canvas.width, canvas.height, 38);
  context.clip();
  const background = context.createLinearGradient(0, 0, 1200, 700);
  background.addColorStop(0, '#071b35');
  background.addColorStop(1, '#102f50');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const header = context.createLinearGradient(0, 0, 1100, 120);
  header.addColorStop(0, '#0b2d50');
  header.addColorStop(1, '#0866d9');
  context.fillStyle = header;
  context.fillRect(0, 0, canvas.width, 128);

  context.save();
  context.globalAlpha = 0.075;
  context.drawImage(logoImage, 710, 210, 390, 390);
  context.restore();

  drawCircularImage(context, logoImage, 58, 30, 70);
  context.fillStyle = '#ffffff';
  context.font = '800 31px Manrope, Arial, sans-serif';
  context.fillText('CONNECT INDIA', 148, 65);
  context.fillStyle = 'rgba(255,255,255,.82)';
  context.font = '500 14px Manrope, Arial, sans-serif';
  context.fillText('UNITED FOR A SAFER TOMORROW.', 150, 91);

  drawRoundedRect(context, 850, 43, 290, 44, 22);
  context.fillStyle = 'rgba(255,255,255,.15)';
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = '700 15px Manrope, Arial, sans-serif';
  context.textAlign = 'center';
  context.fillText(fitText(context, role.toUpperCase(), 260), 995, 71);
  context.textAlign = 'left';

  context.fillStyle = '#8fc5ff';
  context.font = '700 13px Manrope, Arial, sans-serif';
  context.fillText('DIGITAL ID CARD', 68, 180);
  context.fillStyle = '#ffffff';
  context.font = '800 32px Manrope, Arial, sans-serif';
  context.fillText(fitText(context, name || 'Connect India Member', 690), 68, 226);

  const details = [
    ...(identifier ? [[identifierLabel || 'ACCOUNT ID', identifier]] : []),
    ['EMAIL', email || 'Not provided'],
    ['PHONE', phone || 'Not provided'],
    ...(representative ? [['REPRESENTATIVE', representative]] : []),
    ...(region ? [['REGION', region]] : []),
    ...(readiness ? [['READINESS', readiness]] : []),
  ];
  let detailY = 280;
  const detailSpacing = details.length > 5 ? 52 : 60;
  details.forEach(([label, value]) => {
    context.fillStyle = '#8fc5ff';
    context.font = '700 11px Manrope, Arial, sans-serif';
    context.fillText(label.toUpperCase(), 68, detailY);
    context.fillStyle = '#ffffff';
    context.font = '500 16px Manrope, Arial, sans-serif';
    context.fillText(fitText(context, value, 690), 68, detailY + 22);
    detailY += detailSpacing;
  });

  const photoX = 880;
  const photoY = 210;
  const photoSize = 220;
  context.beginPath();
  context.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2 + 7, 0, Math.PI * 2);
  context.fillStyle = 'rgba(255,255,255,.2)';
  context.fill();
  if (photoImage) {
    drawCircularImage(context, photoImage, photoX, photoY, photoSize);
  } else {
    context.beginPath();
    context.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
    context.fillStyle = '#dcecff';
    context.fill();
    context.fillStyle = '#0866d9';
    context.font = '800 72px Manrope, Arial, sans-serif';
    context.textAlign = 'center';
    const initials = String(name || 'CI').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    context.fillText(initials || 'CI', photoX + photoSize / 2, photoY + 137);
    context.textAlign = 'left';
  }

  context.strokeStyle = 'rgba(255,255,255,.28)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(68, 625);
  context.lineTo(1132, 625);
  context.stroke();
  context.fillStyle = 'rgba(255,255,255,.75)';
  context.font = '500 13px Manrope, Arial, sans-serif';
  context.fillText('CONNECT INDIA  ·  RELIEF NETWORK', 68, 657);
  context.fillText('Keep this card for identification', 820, 657);

  return makePng(canvas);
}

function initialsFor(name) {
  return String(name || 'Connect India Member')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
}

export default function DigitalIdCard({
  name,
  role,
  email,
  phone,
  identifier,
  identifierLabel,
  representative,
  region,
  readiness,
  photo,
  onPhotoChange,
}) {
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handlePhotoChange(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setError('');
    setMessage('');
    setUploading(true);
    try {
      if (typeof onPhotoChange !== 'function') {
        throw new Error('Photo updates are not available for this profile.');
      }
      const preparedPhoto = await preparePhoto(file);
      onPhotoChange(preparedPhoto);
      setMessage('ID photo updated and saved to your profile.');
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : 'The photo could not be saved.');
    } finally {
      setUploading(false);
      input.value = '';
    }
  }

  async function handleDownload() {
    setError('');
    setMessage('');
    setDownloading(true);
    try {
      const blob = await renderIdCard({
        name,
        role,
        email,
        phone,
        identifier,
        identifierLabel,
        representative,
        region,
        readiness,
        photo,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileBase = `${role}-${name || 'connect-india-id'}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.href = url;
      link.download = `${fileBase || 'connect-india-id'}-card.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setMessage('Your PNG ID card is ready to download.');
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : 'The ID card could not be downloaded.');
    } finally {
      setDownloading(false);
    }
  }

  function printCard() {
    document.body.classList.add('print-digital-id');
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('print-digital-id');
    }, { once: true });
    window.print();
  }

  return (
    <section id="digital-id-card" className="digital-id-section" aria-label={`${role} digital ID card`}>
      <div className="digital-id-card">
        <img className="digital-id-watermark" src={connectIndiaLogo} alt="" aria-hidden="true" />
        <div className="digital-id-content">
          <div className="digital-id-head">
            <div className="digital-id-brand">
              <img src={connectIndiaLogo} alt="" aria-hidden="true" />
              <div>
                <strong>CONNECT INDIA</strong>
                <span>UNITED FOR A SAFER TOMORROW.</span>
              </div>
            </div>
            <span className="digital-id-role">{role}</span>
          </div>
          <div className="digital-id-body">
            <div className="digital-id-info">
              <span className="digital-id-eyebrow">DIGITAL ID CARD</span>
              <h2>{name || 'Connect India Member'}</h2>
              {representative && <p className="digital-id-representative">Representative: {representative}</p>}
              <dl className="digital-id-details">
                {identifier && <div>
                  <dt>{identifierLabel || 'Account ID'}</dt>
                  <dd>{identifier}</dd>
                </div>}
                {email && <div><dt>Email</dt><dd>{email}</dd></div>}
                {phone && <div><dt>Phone</dt><dd>{phone}</dd></div>}
                {region && <div><dt>Region</dt><dd>{region}</dd></div>}
                {readiness && <div><dt>Readiness</dt><dd>{readiness}</dd></div>}
              </dl>
            </div>
            <div className="digital-id-photo-frame">
              {photo
                ? <img src={photo} alt={`${name || role} ID photo`} />
                : <span aria-label={`${name || 'Member'} initials`}>{initialsFor(name)}</span>}
            </div>
          </div>
          <div className="digital-id-footer">
            <span>CONNECT INDIA · RELIEF NETWORK</span>
            <span>Keep this card for identification</span>
          </div>
        </div>
      </div>

      <div className="digital-id-actions">
        <label className={`btn btn-outline digital-id-upload${uploading ? ' is-disabled' : ''}`}>
          <Upload size={16} aria-hidden="true" />
          {uploading ? 'Processing photo...' : photo ? 'Upload / Change ID Photo' : 'Upload ID Photo'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload or change ID photo (JPG, PNG, or WEBP, up to 3 MB)"
            disabled={uploading}
            onChange={handlePhotoChange}
          />
        </label>
        <button className="btn btn-primary" type="button" onClick={handleDownload} disabled={downloading}>
          <Download size={16} aria-hidden="true" />
          {downloading ? 'Preparing PNG...' : 'Download ID Card'}
        </button>
        <button className="btn btn-outline digital-id-print" type="button" onClick={printCard}>
          <Printer size={16} aria-hidden="true" />
          Print
        </button>
      </div>
      <p className="digital-id-feedback" role={error ? 'alert' : 'status'} aria-live="polite">
        {error || message || 'JPG, PNG, or WEBP photos up to 3 MB are resized before saving.'}
      </p>
    </section>
  );
}
