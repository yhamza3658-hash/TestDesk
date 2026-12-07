// TestDesk - a small product testing app in plain JavaScript.
// This project uses beginner-friendly JavaScript: arrays, objects,
// functions, loops and event listeners. No frameworks or servers.

const issueKey = "testdesk_issues_v1";
const testKey = "testdesk_tests_v1";

// These are EXAMPLE reports, not findings from a real company or website.
const exampleIssues = [
  { id: 101, title: "Preview doesn't refresh after changing the page title", area: "Page editor", priority: "High", status: "Open", steps: "1. Open a sample page\n2. Change its title\n3. Click Preview", expected: "The new title appears in the preview.", actual: "The old title is still shown.", date: "2026-12-03" },
  { id: 102, title: "Long button text goes outside its border on mobile", area: "Mobile layout", priority: "Medium", status: "In progress", steps: "1. Open the page on a small screen\n2. Add a long button label\n3. Preview the page", expected: "Text wraps inside the button.", actual: "Some text appears outside the button.", date: "2026-12-02" },
  { id: 103, title: "Success message is unclear after submitting a form", area: "Contact form", priority: "Low", status: "Open", steps: "1. Fill in the form\n2. Click Submit\n3. Check the confirmation text", expected: "A clear confirmation explains what happens next.", actual: "Only a short generic message appears.", date: "2026-12-01" },
  { id: 104, title: "Page navigation works correctly after a refresh", area: "Navigation", priority: "Low", status: "Resolved", steps: "1. Open the second page\n2. Refresh the browser", expected: "Stay on the selected page.", actual: "Previously returned to the first page; fixed in demo.", date: "2026-11-29" }
];

const exampleTests = [
  { id: 201, title: "Create a new page and save it", area: "Page editor", result: "Passed" },
  { id: 202, title: "Change a page title and check the preview", area: "Page editor", result: "Failed" },
  { id: 203, title: "Submit the contact form with valid details", area: "Contact form", result: "Passed" },
  { id: 204, title: "Check the page layout on a narrow screen", area: "Mobile layout", result: "Not tested" },
  { id: 205, title: "Open a saved page after refreshing", area: "Navigation", result: "Passed" }
];

function loadData(key, examples) {
  const saved = localStorage.getItem(key);
  if (saved === null) return examples;
  try {
    const data = JSON.parse(saved);
    if (Array.isArray(data)) return data;
  } catch (error) {
    console.log("Could not load saved data:", error);
  }
  return examples;
}

let issues = loadData(issueKey, exampleIssues);
let tests = loadData(testKey, exampleTests);
let selectedIssueId = null;
let toastTimer;

function saveData() {
  localStorage.setItem(issueKey, JSON.stringify(issues));
  localStorage.setItem(testKey, JSON.stringify(tests));
}

// A small helper so user-written text is displayed safely as text.
function clean(text) {
  return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
}

function goToPage(name) {
  document.querySelectorAll(".page").forEach(function (page) { page.classList.remove("active"); });
  document.querySelectorAll(".nav-link").forEach(function (link) { link.classList.remove("active"); });
  document.getElementById("page-" + name).classList.add("active");
  document.querySelector('[data-page="' + name + '"]').classList.add("active");
  const names = { overview: "Overview", issues: "Bug reports", tests: "Test cases" };
  document.getElementById("breadcrumb").textContent = names[name];
  renderAll();
}

function countResults() {
  const passed = tests.filter(function (test) { return test.result === "Passed"; }).length;
  const failed = tests.filter(function (test) { return test.result === "Failed"; }).length;
  const completed = passed + failed;
  const rate = completed ? Math.round((passed / completed) * 100) : 0;
  const open = issues.filter(function (issue) { return issue.status !== "Resolved"; }).length;
  return { passed: passed, failed: failed, pending: tests.length - completed, rate: rate, open: open };
}

function priorityClass(priority) {
  return "priority-" + priority.toLowerCase();
}
function statusClass(status) {
  return "status-" + status.toLowerCase().replace(" ", "-");
}

function renderOverview() {
  const totals = countResults();
  document.getElementById("totalIssues").textContent = issues.length;
  document.getElementById("openIssues").textContent = totals.open;
  document.getElementById("passedTests").textContent = totals.passed;
  document.getElementById("passRate").textContent = totals.rate + "%";
  document.getElementById("testCountCaption").textContent = "Across " + tests.length + " test cases";
  document.getElementById("navIssueCount").textContent = totals.open;
  document.getElementById("legendPassed").textContent = totals.passed;
  document.getElementById("legendFailed").textContent = totals.failed;
  document.getElementById("legendPending").textContent = totals.pending;
  document.getElementById("progressPercent").textContent = totals.rate + "%";
  document.getElementById("progressRing").style.background = "conic-gradient(#6960df " + (totals.rate * 3.6) + "deg, #ececf4 0)";
  document.getElementById("testSummaryText").textContent = totals.passed + " of " + tests.length + " tests passed";
  document.getElementById("testSummaryFill").style.width = (tests.length ? (totals.passed / tests.length) * 100 : 0) + "%";

  const recent = issues.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 4);
  document.getElementById("recentIssues").innerHTML = recent.length ? recent.map(function (issue) {
    return '<div class="issue-row"><div class="issue-main"><button class="issue-title" data-view="' + issue.id + '">' + clean(issue.title) + '</button><div class="issue-meta">' + clean(issue.area) + '<span>·</span>' + clean(issue.date) + '</div></div><div class="issue-tags"><span class="pill ' + priorityClass(issue.priority) + '">' + clean(issue.priority) + '</span><span class="pill ' + statusClass(issue.status) + '">' + clean(issue.status) + '</span></div></div>';
  }).join("") : '<div class="empty">No bug reports yet.</div>';
}

function renderIssues() {
  const search = document.getElementById("issueSearch").value.trim().toLowerCase();
  const status = document.getElementById("statusFilter").value;
  const priority = document.getElementById("priorityFilter").value;
  const filtered = issues.filter(function (issue) {
    const words = (issue.title + " " + issue.area + " " + issue.steps).toLowerCase();
    return words.includes(search) && (status === "All" || issue.status === status) && (priority === "All" || issue.priority === priority);
  }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  document.getElementById("issueListCount").textContent = "Showing " + filtered.length + " of " + issues.length + " bug reports";
  document.getElementById("issueList").innerHTML = filtered.length ? filtered.map(function (issue) {
    return '<div class="issue-row"><div class="issue-main"><button class="issue-title" data-view="' + issue.id + '">' + clean(issue.title) + '</button><div class="issue-meta">#' + issue.id + ' <span>·</span> ' + clean(issue.area) + ' <span>·</span> ' + clean(issue.date) + '</div></div><div class="issue-tags"><span class="pill ' + priorityClass(issue.priority) + '">' + clean(issue.priority) + '</span><span class="pill ' + statusClass(issue.status) + '">' + clean(issue.status) + '</span></div><div class="list-actions"><button class="icon-button" data-edit="' + issue.id + '" title="Edit bug report" aria-label="Edit bug report">Edit</button><button class="icon-button" data-delete="' + issue.id + '" title="Delete bug report" aria-label="Delete bug report">✕</button></div></div>';
  }).join("") : '<div class="empty"><strong>No matching reports</strong>Try changing a filter or add a new bug report.</div>';
}

function renderTests() {
  const search = document.getElementById("testSearch").value.trim().toLowerCase();
  const result = document.getElementById("testStatusFilter").value;
  const filtered = tests.filter(function (test) {
    return (test.title + " " + test.area).toLowerCase().includes(search) && (result === "All" || test.result === result);
  });
  document.getElementById("testListCount").textContent = "Showing " + filtered.length + " of " + tests.length + " test cases";
  document.getElementById("testList").innerHTML = filtered.length ? filtered.map(function (test, index) {
    return '<div class="test-row"><span class="test-number">TC-' + String(index + 1).padStart(2, "0") + '</span><div class="test-content"><strong>' + clean(test.title) + '</strong><small>' + clean(test.area) + ' · ' + clean(test.result) + '</small></div><div class="test-buttons"><button class="test-action pass ' + (test.result === "Passed" ? "selected" : "") + '" data-test="' + test.id + '" data-result="Passed">✓ Pass</button><button class="test-action fail ' + (test.result === "Failed" ? "selected" : "") + '" data-test="' + test.id + '" data-result="Failed">✕ Fail</button><button class="test-action" data-test="' + test.id + '" data-result="Not tested">Reset</button><button class="test-delete" data-delete-test="' + test.id + '" title="Remove test case" aria-label="Remove test case">×</button></div></div>';
  }).join("") : '<div class="empty"><strong>No matching test cases</strong>Add a new test case or change the filter.</div>';
}

function renderAll() {
  renderOverview();
  renderIssues();
  renderTests();
}

function openNewIssue() {
  document.getElementById("issueForm").reset();
  document.getElementById("issueId").value = "";
  document.getElementById("issueDialogTitle").textContent = "Report a bug";
  document.getElementById("issueDialog").showModal();
}

function editIssue(id) {
  const issue = issues.find(function (item) { return item.id === id; });
  if (!issue) return;
  document.getElementById("issueId").value = issue.id;
  document.getElementById("bugTitle").value = issue.title;
  document.getElementById("bugArea").value = issue.area;
  document.getElementById("bugPriority").value = issue.priority;
  document.getElementById("bugStatus").value = issue.status;
  document.getElementById("bugSteps").value = issue.steps;
  document.getElementById("bugExpected").value = issue.expected;
  document.getElementById("bugActual").value = issue.actual;
  document.getElementById("issueDialogTitle").textContent = "Edit bug report";
  document.getElementById("detailsDialog").close();
  document.getElementById("issueDialog").showModal();
}

function showIssue(id) {
  const issue = issues.find(function (item) { return item.id === id; });
  if (!issue) return;
  selectedIssueId = id;
  const fields = [
    ["Page / feature", issue.area], ["Steps to reproduce", issue.steps],
    ["Expected result", issue.expected || "Not provided"],
    ["Actual result", issue.actual || "Not provided"]
  ];
  document.getElementById("detailsContent").innerHTML = '<div class="details-title">' + clean(issue.title) + '</div><div class="details-tags"><span class="pill ' + priorityClass(issue.priority) + '">' + clean(issue.priority) + '</span><span class="pill ' + statusClass(issue.status) + '">' + clean(issue.status) + '</span></div>' + fields.map(function (field) { return '<div class="detail-section"><b>' + field[0] + '</b><p>' + clean(field[1]) + '</p></div>'; }).join("");
  document.getElementById("detailsDialog").showModal();
}

function saveIssue(event) {
  event.preventDefault();
  const id = Number(document.getElementById("issueId").value);
  const existing = issues.find(function (item) { return item.id === id; });
  const issue = {
    id: existing ? existing.id : Date.now(),
    title: document.getElementById("bugTitle").value.trim(),
    area: document.getElementById("bugArea").value.trim(),
    priority: document.getElementById("bugPriority").value,
    status: document.getElementById("bugStatus").value,
    steps: document.getElementById("bugSteps").value.trim(),
    expected: document.getElementById("bugExpected").value.trim(),
    actual: document.getElementById("bugActual").value.trim(),
    date: existing ? existing.date : new Date().toISOString().slice(0, 10)
  };
  if (!issue.title || !issue.area || !issue.steps) return;
  if (existing) {
    const index = issues.indexOf(existing);
    issues[index] = issue;
  } else {
    issues.push(issue);
  }
  saveData();
  renderAll();
  document.getElementById("issueDialog").close();
  showToast(existing ? "Bug report updated" : "Bug report created");
}

function deleteIssue(id) {
  if (!confirm("Delete this bug report?")) return;
  issues = issues.filter(function (item) { return item.id !== id; });
  saveData(); renderAll(); showToast("Bug report deleted");
}

function saveTest(event) {
  event.preventDefault();
  const title = document.getElementById("newTestTitle").value.trim();
  const area = document.getElementById("newTestArea").value.trim();
  if (!title || !area) return;
  tests.push({ id: Date.now(), title: title, area: area, result: "Not tested" });
  saveData(); renderAll();
  document.getElementById("testDialog").close();
  document.getElementById("testForm").reset();
  showToast("Test case added");
}

function updateTest(id, result) {
  const test = tests.find(function (item) { return item.id === id; });
  if (!test) return;
  test.result = result;
  saveData(); renderAll(); showToast("Test result updated");
}

function deleteTest(id) {
  if (!confirm("Delete this test case?")) return;
  tests = tests.filter(function (item) { return item.id !== id; });
  saveData(); renderAll(); showToast("Test case deleted");
}

// Export the issue list as a CSV that opens in Excel or Google Sheets.
function exportCsv() {
  const headings = ["ID", "Title", "Page", "Priority", "Status", "Steps", "Expected", "Actual", "Date"];
  const rows = issues.map(function (issue) {
    return [issue.id, issue.title, issue.area, issue.priority, issue.status, issue.steps, issue.expected, issue.actual, issue.date];
  });
  function csvCell(value) {
    return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
  }
  const csv = [headings].concat(rows).map(function (row) { return row.map(csvCell).join(","); }).join("\r\n");
  const file = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "testdesk-bug-reports.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Bug reports exported");
}

// Connect all buttons to their actions.
document.querySelectorAll(".nav-link").forEach(function (button) {
  button.addEventListener("click", function () { goToPage(button.dataset.page); });
});
["newIssueTop", "newIssueOverview", "newIssuePage"].forEach(function (id) {
  document.getElementById(id).addEventListener("click", openNewIssue);
});
document.getElementById("seeIssues").addEventListener("click", function () { goToPage("issues"); });
document.getElementById("viewTests").addEventListener("click", function () { goToPage("tests"); });
document.getElementById("newTestButton").addEventListener("click", function () { document.getElementById("testDialog").showModal(); });
document.getElementById("issueForm").addEventListener("submit", saveIssue);
document.getElementById("testForm").addEventListener("submit", saveTest);
document.getElementById("issueSearch").addEventListener("input", renderIssues);
document.getElementById("statusFilter").addEventListener("change", renderIssues);
document.getElementById("priorityFilter").addEventListener("change", renderIssues);
document.getElementById("testSearch").addEventListener("input", renderTests);
document.getElementById("testStatusFilter").addEventListener("change", renderTests);
document.getElementById("exportCsv").addEventListener("click", exportCsv);
document.getElementById("editFromDetails").addEventListener("click", function () { editIssue(selectedIssueId); });
document.querySelectorAll("[data-close]").forEach(function (button) {
  button.addEventListener("click", function () { document.getElementById(button.dataset.close).close(); });
});

// One listener handles buttons inside lists, even after they are updated.
document.addEventListener("click", function (event) {
  const view = event.target.closest("[data-view]");
  const edit = event.target.closest("[data-edit]");
  const remove = event.target.closest("[data-delete]");
  const changeTest = event.target.closest("[data-test]");
  const removeTest = event.target.closest("[data-delete-test]");
  if (view) showIssue(Number(view.dataset.view));
  if (edit) editIssue(Number(edit.dataset.edit));
  if (remove) deleteIssue(Number(remove.dataset.delete));
  if (changeTest) updateTest(Number(changeTest.dataset.test), changeTest.dataset.result);
  if (removeTest) deleteTest(Number(removeTest.dataset.deleteTest));
});

renderAll();
