function calculateAge(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

function normalizeGender(g) {
  const s = String(g || '').trim().toLowerCase();
  if (!s) return '';
  if (['male', 'boy', 'boys', 'man', 'men', 'm'].includes(s)) return 'male';
  if (['female', 'girl', 'girls', 'woman', 'women', 'f'].includes(s)) return 'female';
  if (['mixed', 'all', 'open', 'any', 'other', 'both', 'co-ed', 'coed'].some((k) => s.includes(k))) return 'mixed';
  return s;
}

function checkEligibility(event, { dob, age, gender } = {}) {
  const issues = [];
  const calculatedAge = dob ? calculateAge(dob) : (age !== undefined && age !== '' ? Number(age) : null);

  // Gender check
  const evGenderRaw = String(event?.genderCategory || '').trim();
  const evGender = normalizeGender(evGenderRaw);
  const userGender = normalizeGender(gender);
  if (evGender && evGender !== 'mixed') {
    if (!userGender) {
      issues.push(`Gender is required for this ${evGenderRaw} event.`);
    } else if (userGender !== evGender) {
      issues.push(`Gender mismatch: This event is for ${evGenderRaw} participants only, but provided gender is ${gender}.`);
    }
  }

  // Age / DOB check
  const evAgeRaw = String(event?.ageCategory || '').trim();
  const underMatch = evAgeRaw.match(/under[\s-]*(\d{1,2})|\bu[\s-]*(\d{1,2})\b/i);
  if (underMatch) {
    const maxAge = Number(underMatch[1] || underMatch[2]);
    if (calculatedAge === null || Number.isNaN(calculatedAge)) {
      issues.push(`Valid Date of Birth / Age is required to check ${evAgeRaw} eligibility.`);
    } else if (calculatedAge > maxAge) {
      issues.push(`Age mismatch: This event is for ${evAgeRaw} (max ${maxAge} years), but calculated age is ${calculatedAge} years.`);
    }
  }

  // Check manual age matches DOB if both provided
  if (dob && age !== undefined && age !== '' && calculatedAge !== null) {
    const enteredAge = Number(age);
    if (!Number.isNaN(enteredAge) && Math.abs(enteredAge - calculatedAge) > 1) {
      issues.push(`Entered age (${enteredAge}) does not match Date of Birth (calculated age: ${calculatedAge}).`);
    }
  }

  return { eligible: issues.length === 0, issues, calculatedAge };
}

module.exports = { calculateAge, normalizeGender, checkEligibility };
