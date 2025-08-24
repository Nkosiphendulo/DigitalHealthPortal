const patients = [
  "Nzuzo Nduli",
  "Lungani Chiliza",
  "Nkosipendule Makhosonke",
  "Lulama Hlatshwayo",
  "Thembelihle Mntengu",
  "M Nkomonde"
];
let patientRecords = {
  "nzuzo nduli": [],
  "lungani chiliza": [],
  "nkosipendule makhosonke": [],
  "lulama hlatshwayo": [],
  "thembelihle mntengu": [],
  "m nkomonde": []
};

// New: For email-based lookup and record creation/update
let foundProfile = null;
let foundRecord = null;
let isNewRecord = false;
const searchInput = document.getElementById('searchPatient');
const searchBtn = document.getElementById('searchBtn');
const suggestionList = document.getElementById('suggestionList');
const updateModal = document.getElementById('updateModal');
const patientNameDisplay = document.getElementById('patientNameDisplay');
const diagnosisInput = document.getElementById('diagnosis');
const treatmentInput = document.getElementById('treatment');
const noteInput = document.getElementById('note');
const dateInput = document.getElementById('dateField');
let selectedPatient = null;
async function filterPatients(query) {
  const val = query.trim().toLowerCase();
  if (!val) {
    suggestionList.style.display = 'none';
    return;
  }
  // If input looks like an email, try backend lookup
  if (val.includes('@')) {
    try {
      const res = await fetch(`/records/api/patient-lookup?email=${encodeURIComponent(val)}`);
      suggestionList.innerHTML = '';
      if (res.ok) {
        const data = await res.json();
        foundProfile = data.profile;
        foundRecord = data.record;
        isNewRecord = !foundRecord;
        const li = document.createElement('li');
        li.textContent = foundProfile.full_name + ' (' + foundProfile.email + ')';
        li.onclick = () => selectPatient(foundProfile, foundRecord);
        suggestionList.appendChild(li);
        suggestionList.style.display = 'block';
      } else {
        foundProfile = null;
        foundRecord = null;
        isNewRecord = false;
        suggestionList.style.display = 'none';
        showMessage("No patient found with that email. Please check and try again.", "red");
      }
    } catch (e) {
      foundProfile = null;
      foundRecord = null;
      isNewRecord = false;
      suggestionList.style.display = 'none';
      showMessage("No patient found with that email. Please check and try again.", "red");
    }
    return;
  }
  // Fallback: name search (existing functionality)
  const matches = patients.filter(p => p.toLowerCase().includes(val));
  if (matches.length === 0) {
    suggestionList.style.display = 'none';
    showMessage("No patient found with that name. Please check and try again.", "red");
    return;
  }
  suggestionList.innerHTML = '';
  matches.forEach(name => {
    const li = document.createElement('li');
    li.textContent = name;
    li.onclick = () => selectPatient(name);
    suggestionList.appendChild(li);
  });
  suggestionList.style.display = 'block';
}

// Only search when the button is pressed
searchBtn.addEventListener('click', function() {
  filterPatients(searchInput.value);
});
}
function selectPatient(nameOrProfile, record) {
  // If called from email search, nameOrProfile is profile, record is patient record (or undefined)
  if (typeof nameOrProfile === 'object' && nameOrProfile.email) {
    selectedPatient = nameOrProfile;
    suggestionList.style.display = 'none';
    searchInput.value = nameOrProfile.email;
    // If record exists, fill fields, else blank
    diagnosisInput.value = record && record.diagnosis ? record.diagnosis : '';
    treatmentInput.value = record && record.treatment ? record.treatment : '';
    noteInput.value = record && record.notes ? record.notes : '';
    dateInput.value = record && record.visit_date ? record.visit_date : '';
    patientNameDisplay.textContent = nameOrProfile.full_name || nameOrProfile.email;
    isNewRecord = !record;
    foundRecord = record;
    updateModal.style.display = 'flex';
    return;
  }
  // Fallback: name search (existing functionality)
  selectedPatient = nameOrProfile;
  suggestionList.style.display = 'none';
  searchInput.value = nameOrProfile;
  diagnosisInput.value = '';
  treatmentInput.value = '';
  noteInput.value = '';
  dateInput.value = '';
  patientNameDisplay.textContent = nameOrProfile;
  updateModal.style.display = 'flex';
}
function closeModal() {
  updateModal.style.display = 'none';
  selectedPatient = null;
  searchInput.value = '';
}
async function submitUpdate() {
  if (!selectedPatient) {
    showMessage("No patient selected!", "red");
    return;
  }
  // If selectedPatient is an object with email, use new logic
  if (typeof selectedPatient === 'object' && selectedPatient.email) {
    // Validate required fields
    if (!diagnosisInput.value.trim() || !treatmentInput.value.trim() || !dateInput.value) {
      showMessage("Please fill Diagnosis, Treatment and Date fields.", "red");
      return;
    }
    // If updating existing record
    if (!isNewRecord && foundRecord && foundRecord.id) {
      const updateData = {
        diagnosis: diagnosisInput.value.trim(),
        treatment: treatmentInput.value.trim(),
        notes: noteInput.value.trim(),
        visit_date: dateInput.value
      };
      try {
        const res = await fetch(`/records/api/patient-record/${foundRecord.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        });
        if (res.ok) {
          showMessage(`Record updated for ${selectedPatient.full_name || selectedPatient.email}.`, "green");
          updateModal.style.display = 'none';
          searchInput.value = '';
          selectedPatient = null;
        } else {
          const err = await res.json();
          showMessage(err.error || "Failed to update record.", "red");
        }
      } catch (err) {
        showMessage("Failed to update record.", "red");
      }
      return;
    }
    // If creating new record
    if (isNewRecord && foundProfile) {
      // You may want to get nurse_id from session or UI; here we use a placeholder
      const nurse_id = 'nurse-001';
      const newRecord = {
        patient_id: foundProfile.student_number || foundProfile.staff_number || foundProfile.id,
        nurse_id: nurse_id,
        visit_date: dateInput.value,
        symptoms: '',
        diagnosis: diagnosisInput.value.trim(),
        treatment: treatmentInput.value.trim(),
        notes: noteInput.value.trim(),
        follow_up_date: '',
        email: foundProfile.email
      };
      try {
        const res = await fetch(`/records/api/patient-record`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRecord)
        });
        if (res.ok) {
          showMessage(`Record created for ${selectedPatient.full_name || selectedPatient.email}.`, "green");
          updateModal.style.display = 'none';
          searchInput.value = '';
          selectedPatient = null;
        } else {
          const err = await res.json();
          showMessage(err.error || "Failed to create record.", "red");
        }
      } catch (err) {
        showMessage("Failed to create record.", "red");
      }
      return;
    }
  }
  // Fallback: name search (existing functionality)
  if (!diagnosisInput.value.trim() || !treatmentInput.value.trim() || !dateInput.value) {
    showMessage("Please fill Diagnosis, Treatment and Date fields.", "red");
    return;
  }
  const patientKey = selectedPatient.toLowerCase();
  const newRecord = {
    diagnosis: diagnosisInput.value.trim(),
    treatment: treatmentInput.value.trim(),
    note: noteInput.value.trim(),
    date: dateInput.value
  };
  if (!patientRecords[patientKey]) {
    patientRecords[patientKey] = [];
  }
  patientRecords[patientKey].push(newRecord);
  showMessage(`Record updated for ${selectedPatient}.`, "green");
  updateModal.style.display = 'none';
  searchInput.value = '';
  selectedPatient = null;
}
function showMessage(msg, color = "green") {
  const box = document.getElementById("message-box");
  box.style.display = "block";
  box.style.backgroundColor = color === "green" ? "#d4edda" : "#f8d7da";
  box.style.color = color === "green" ? "#155724" : "#721c24";
  box.innerText = msg;
  setTimeout(() => box.style.display = "none", 4000);
}
