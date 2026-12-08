import React, { useEffect, useState } from 'react';
import HouseholdMap from './HouseholdMap';
import { PHOTO_TYPES, request } from './portal';

export function HouseholdDetails({ lang, csrf, profile, referral = '', fieldClass }) {
  const tamil = lang === 'ta';
  const profileDetails = profile?.profileDetails;
  const showConstituency = !profile?.constituency;
  const showLocation = profile?.lat == null || profile?.lng == null;
  const [constituencies, setConstituencies] = useState([]);
  const [pin, setPin] = useState({ lat: '', lng: '' });
  const [constituency, setConstituency] = useState('');
  const [manual, setManual] = useState(false);
  const [lookupMessage, setLookupMessage] = useState('');

  useEffect(() => {
    if (!showConstituency) return;
    let active = true;
    request('constituencies').then(({ constituencies: list }) => {
      if (active) setConstituencies(list);
    }).catch(() => {
      if (active) setLookupMessage(tamil ? 'தொகுதிப் பட்டியலை ஏற்ற முடியவில்லை.' : 'The constituency list could not load.');
    });
    return () => { active = false; };
  }, [showConstituency, tamil]);

  useEffect(() => {
    if (!showConstituency || !csrf || pin.lat === '' || pin.lng === '' || manual) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const result = await request('locate-constituency', { body: pin, csrf });
        if (!active) return;
        setConstituency(String(result.constituency ?? ''));
        setLookupMessage(result.constituency ? '' : (tamil
          ? 'வரைபட இடத்திற்கு தொகுதி கிடைக்கவில்லை. பட்டியலில் தேர்வு செய்யலாம்.'
          : 'The pin did not match one constituency. You can choose it from the list.'));
      } catch {
        if (active) setLookupMessage(tamil ? 'தொகுதியைக் கண்டறிய முடியவில்லை.' : 'The constituency could not be found.');
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [pin, manual, csrf, showConstituency, tamil]);

  return (
    <div className="space-y-3 pt-3">
      <div className="grid sm:grid-cols-2 gap-3">
        {profileDetails?.age == null && <label>{tamil ? 'வயது' : 'Age'}<input name="age" type="number" min={18} max={125} className={fieldClass} /></label>}
        {!profileDetails?.sex && <label>{tamil ? 'பாலினம்' : 'Sex'}<select name="sex" className={fieldClass}>
          <option value="">{tamil ? 'தேர்வு செய்யவும்' : 'Choose'}</option>
          <option value="Male">{tamil ? 'ஆண்' : 'Male'}</option>
          <option value="Female">{tamil ? 'பெண்' : 'Female'}</option>
          <option value="Other">{tamil ? 'மற்றவை' : 'Other'}</option>
          <option value="Prefer not to say">{tamil ? 'தெரிவிக்க விரும்பவில்லை' : 'Prefer not to say'}</option>
        </select></label>}
        {!profile?.email && <label>{tamil ? 'மின்னஞ்சல்' : 'Email'}<input name="email" type="email" maxLength={150} autoComplete="email" className={fieldClass} /></label>}
        {showConstituency && <label>{tamil ? 'சட்டமன்றத் தொகுதி' : 'Assembly constituency'}
          <select name="constituency" value={constituency} className={fieldClass}
            onChange={(event) => { setConstituency(event.target.value); setManual(true); setLookupMessage(''); }}>
            <option value="">{tamil ? 'தேர்வு செய்யவும்' : 'Choose'}</option>
            {constituencies.map(({ number, name }) => <option key={number} value={number}>{number} · {name}</option>)}
          </select>
        </label>}
        {!profile?.rationCard && <label>{tamil ? 'குடும்ப அட்டை எண்' : 'Family ration card number'}<input name="rationCard" maxLength={48} className={fieldClass} /></label>}
        {!profileDetails?.hasReferrer && <label>{tamil ? 'பரிந்துரைத்தவரின் கைபேசி எண் அல்லது உறுப்பினர் எண்' : 'Referrer’s mobile or member ID'}
          <input name="referredBy" maxLength={32} defaultValue={referral} className={fieldClass} />
        </label>}
        {!profile?.photo && <label>{tamil ? 'சுயவிவரப் படம்' : 'Profile photo'}<input name="photo" type="file" accept={PHOTO_TYPES} className={fieldClass} /></label>}
        {!profileDetails?.rationPhotos.includes('ration_front') && <label>{tamil ? 'குடும்ப அட்டை முன்பக்கம்' : 'Ration card front'}<input name="rationFront" type="file" accept={PHOTO_TYPES} className={fieldClass} /></label>}
        {!profileDetails?.rationPhotos.includes('ration_back') && <label>{tamil ? 'குடும்ப அட்டை பின்பக்கம்' : 'Ration card back'}<input name="rationBack" type="file" accept={PHOTO_TYPES} className={fieldClass} /></label>}
        {!profile?.address && <label>{tamil ? 'வீட்டு முகவரி' : 'House address'}
          <input name="address" maxLength={400} autoComplete="street-address" className={fieldClass} />
        </label>}
      </div>
      <p className="text-xs text-slate-600">{tamil ? 'ஒரு படத்திற்கு அதிகபட்சம் 5 MB.' : 'Up to 5 MB per photo.'}</p>
      {showLocation && <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <HouseholdMap lat={pin.lat} lng={pin.lng} lang={lang} onSelect={(lat, lng) => setPin({ lat, lng })} />
        <input type="hidden" name="lat" value={pin.lat} />
        <input type="hidden" name="lng" value={pin.lng} />
      </div>}
      {lookupMessage && <p className="text-xs text-slate-600" role="status">{lookupMessage}</p>}
    </div>
  );
}
