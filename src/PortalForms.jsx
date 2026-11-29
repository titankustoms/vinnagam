import React from 'react';
import { PHOTO_TYPES, VIDEO_TYPES, villageDate } from './portal';

const fieldClass = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-300';
const buttonClass = 'w-full py-3 rounded-xl bg-[#0F4C3A] text-white font-bold disabled:opacity-60';

export function Terms({ value, onChange, version, lang }) {
  const tamil = lang === 'ta';
  return (
    <div className="rounded-xl border border-slate-200 p-3 text-xs text-slate-700 space-y-2">
      <details>
        <summary className="cursor-pointer font-bold text-[#0F4C3A]">
          {tamil ? 'பதிவு விதிமுறைகள் மற்றும் தனியுரிமை' : 'Registration terms and privacy notice'} {version && `(${version})`}
        </summary>
        <ul className="pl-4 pt-2 list-disc space-y-2">
          <li>{tamil ? 'குடும்பப் பதிவைச் சரிபார்க்கவும், உறுப்பினர் கணக்குகளை நிர்வகிக்கவும், சமூகப் பணிகளை ஒருங்கிணைக்கவும் அறக்கட்டளை பதிவு விவரங்களைப் பயன்படுத்தும்.' : 'The trust uses registration details to review household applications, manage member accounts and coordinate community work.'}</li>
          <li>{tamil ? 'அங்கீகரிக்கப்பட்ட நிர்வாகிகள் குடும்ப விவரங்கள், முகவரி, வரைபடக் குறி, தொடர்பு விவரங்கள், புகைப்படம் ஆகியவற்றைப் பார்க்கலாம். குடும்ப அட்டை எண் மறைக்கப்பட்ட வடிவில் காட்டப்படும். குழுப் பொறுப்பாளர்களின் பெயரும் பொறுப்பும் மட்டும் பொதுப் பட்டியலில் காட்டப்படும்.' : 'Authorised managers can review household profiles, contacts, photos and home pins. The ration number is displayed in masked form. The public team directory lists appointed team members by name and role only.'}</li>
          <li>{tamil ? 'குடும்ப அட்டையின் முன், பின் படங்களை ஒப்புதலுக்கு முன் நிர்வாகிகள் சரிபார்க்கலாம். ஒப்புதலுக்குப் பிறகு படங்கள் உங்கள் தனிப்பட்ட ஆவணப் பெட்டகத்தில் கிடைக்கும்.' : 'Authorised managers can review both sides of the ration card before approval. After approval, the photos are available in your private document vault.'}</li>
          <li>{tamil ? 'நீங்கள் பகிரும் பரிந்துரை இணைப்பில் உங்கள் கைப்பேசி எண்ணும் தொகுதி எண்ணும் இருக்கலாம்.' : 'The referral link you choose to share may contain your mobile number and constituency.'}</li>
          <li>{tamil ? 'தனிப்பட்ட சேமிப்பகக் கோப்புகளை அந்தக் கணக்கிற்கு மட்டுமே பதிவிறக்க முடியும். அசல் ஆவணங்களையும் தனியாக வைத்திருக்கவும். பகிர அனுமதியுள்ள ஆவணங்களை மட்டுமே பதிவேற்றவும்.' : 'Vault downloads are restricted to the account that uploaded the file. Keep your original documents and upload only files you have permission to store.'}</li>
          <li>{tamil ? 'குடும்ப உறுப்பினரைச் சேர்க்க அவரின் அனுமதியும், குழந்தைக்கு பெற்றோர் அல்லது பாதுகாவலரின் அனுமதியும் தேவை. திருத்தம், நீக்கம் அல்லது தனியுரிமைக் கேள்விகளுக்கு அறக்கட்டளையைத் தொடர்பு கொள்ளவும்.' : 'Obtain permission before adding a family member, including parent or guardian permission for a child. For corrections, deletion or privacy enquiries, contact the trust at admin@vinnagam.org.'}</li>
          <li>{tamil ? 'வரைபடத்தைப் பார்க்க OpenStreetMap வரைபடத் தரவு உங்கள் உலாவியில் ஏற்றப்படும். உங்கள் வீட்டுக் குறி இந்தப் பதிவுடன் மட்டுமே சேமிக்கப்படும்.' : 'Your browser loads map tiles from OpenStreetMap. Your selected home pin is saved with your registration.'}</li>
        </ul>
      </details>
      <label className="flex items-start gap-2 cursor-pointer">
        <input type="checkbox" required checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{tamil ? 'விதிமுறைகளையும் தனியுரிமை அறிவிப்பையும் ஏற்கிறேன்.' : 'I accept the registration terms and privacy notice.'}</span>
      </label>
    </div>
  );
}

export function PasswordField({ existing = false }) {
  return <input name="password" type="password" required minLength={existing ? undefined : 12}
    maxLength={72} autoComplete={existing ? 'current-password' : 'new-password'}
    placeholder={existing ? 'Password' : 'Password (at least 12 characters)'} aria-label="Password" className={fieldClass} />;
}

export function ContentEditor({ editor, busy, onSubmit, onClose, onDelete }) {
  const { kind, item } = editor;
  const obituary = kind === 'obituary';
  const gallery = kind === 'gallery';
  const label = obituary ? 'obituary' : gallery ? 'gallery item' : 'news post';
  const titleKey = obituary ? 'name' : 'title';
  const bodyKey = obituary ? 'tribute' : 'desc';
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="editor-title"
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 shadow-2xl space-y-4">
        <div className="flex justify-between gap-3">
          <h3 id="editor-title" className="text-lg font-extrabold text-[#0F4C3A]">{item ? 'Edit' : 'Add'} {label}</h3>
          <button type="button" onClick={onClose} disabled={busy} className="text-sm">Close</button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3 text-sm">
          <input type="hidden" name="kind" value={kind} />
          <input name={`${titleKey}En`} required maxLength={150} defaultValue={item?.[`${titleKey}En`]}
            placeholder={obituary ? 'Name in English' : 'Title in English'} className={fieldClass} />
          <input name={`${titleKey}Ta`} maxLength={150} defaultValue={item?.[`${titleKey}Ta`]}
            placeholder={obituary ? 'தமிழில் பெயர்' : 'தமிழில் தலைப்பு'} className={fieldClass} />
          {obituary && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <input name="age" type="number" min={0} max={125} required defaultValue={item?.age} placeholder="Age" className={fieldClass} />
                <label>Date of passing
                  <input name="passedDate" type="date" required max={villageDate()} defaultValue={item?.passedDate || villageDate()} className={fieldClass} />
                </label>
              </div>
              <input name="street" maxLength={150} placeholder="Street" defaultValue={item?.street} className={fieldClass} />
            </>
          )}
          {!gallery && (
            <>
              <textarea name={`${bodyKey}En`} required maxLength={3000} rows={3} placeholder={obituary ? 'Memorial tribute' : 'News or event details'} defaultValue={item?.[`${bodyKey}En`]} className={fieldClass} />
              <textarea name={`${bodyKey}Ta`} maxLength={3000} rows={3} placeholder="தமிழில் விவரம்" defaultValue={item?.[`${bodyKey}Ta`]} className={fieldClass} />
            </>
          )}
          <label className="block space-y-1">
            <span>{item ? 'Replace media (optional)' : gallery ? 'Photo or video from your device' : 'Photo from your device (optional)'}</span>
            <input name="file" type="file" required={gallery && !item} accept={gallery ? `${PHOTO_TYPES},${VIDEO_TYPES}` : PHOTO_TYPES} className={fieldClass} />
          </label>
          {gallery && <p className="text-xs text-slate-500">Photos up to 10 MB. MP4 or WebM videos up to 100 MB. H.264 MP4 plays on most phones.</p>}
          <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Saving…' : item ? 'Save changes' : 'Publish'}</button>
          {item && <button type="button" disabled={busy} onClick={onDelete} className="text-sm font-bold text-rose-700">Remove from site</button>}
        </form>
      </div>
    </div>
  );
}
