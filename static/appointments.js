function updateStatus(rowNum, status) {
  const statusCell = document.getElementById("status" + rowNum);
  let className = "";
  if (status === "Approved") className = "status-approved";
  else if (status === "Declined") className = "status-declined";
  else className = "status-pending";
  statusCell.innerHTML = `<span class="${className}">${status}</span>`;
}

function searchAppointments() {
  const input = document.getElementById("searchInput");
  const filter = input.value.toLowerCase();
  const table = document.getElementById("appointmentsTable");
  const rows = table.getElementsByTagName("tr");
  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i].getElementsByTagName("td");
    let match = false;
    for (let j = 0; j < cells.length - 1; j++) {
      if (cells[j].textContent.toLowerCase().indexOf(filter) > -1) {
        match = true;
        break;
      }
    }
    rows[i].style.display = match ? "" : "none";
  }
}
