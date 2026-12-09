

// Unique ID for this browser tab
const tabId = crypto.randomUUID();

// Notify the server that this tab is active
async function sendHeartbeat() {
  try {
    await fetch("/api/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tabId })
    });
  } catch (error) {
    console.error("Heartbeat failed:", error);
  }
}

// Send the first heartbeat immediately
sendHeartbeat();

// Continue sending a heartbeat every 3 seconds
const heartbeatInterval = setInterval(sendHeartbeat, 3000);

// Notify the server when this tab closes
window.addEventListener("pagehide", () => {
  clearInterval(heartbeatInterval);

  fetch("/api/heartbeat/close", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tabId }),
    keepalive: true
  });
});


const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");
const savedCount = document.getElementById("saved-count");

let savedJobs = [];

async function fetchSavedJobs() {
  const res = await fetch("/api/saved");

  if (!res.ok) {
    throw new Error("Could not load saved jobs");
  }

  savedJobs = await res.json();
  renderSavedJobs();
}

async function saveJob(jobId) {
  const res = await fetch("/api/saved", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "Could not save job");
    return;
  }

  await fetchSavedJobs();
  await show(search.value);
}

async function removeJob(jobId) {
  const res = await fetch(`/api/saved/${encodeURIComponent(jobId)}`, {
    method: "DELETE"
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "Could not remove job");
    return;
  }

  await fetchSavedJobs();
  await show(search.value);
}

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);

  if (!res.ok) {
    throw new Error("Could not load jobs");
  }

  const jobs = await res.json();
  list.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");
    const details = document.createElement("p");

    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. ` +
      `Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    const isSaved = savedJobs.some((saved) => saved.id === job.id);

    button.textContent = isSaved ? "Saved" : "Save";
    button.disabled = isSaved;

    if (!isSaved) {
      button.addEventListener("click", () => saveJob(job.id));
    }

    li.append(details, button);
    list.append(li);
  }
}

function renderSavedJobs() {
  savedList.innerHTML = "";
  savedCount.textContent = `(${savedJobs.length})`;

  if (savedJobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "You haven't saved any jobs yet.";
    savedList.append(li);
    return;
  }

  for (const job of savedJobs) {
    const li = document.createElement("li");
    const details = document.createElement("p");

    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. ` +
      `Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    button.textContent = "Remove";

    button.addEventListener("click", () => removeJob(job.id));

    li.append(details, button);
    savedList.append(li);
  }
}

search.addEventListener("input", () => show(search.value));

async function init() {
  try {
    await fetchSavedJobs();
    await show();
  } catch (error) {
    console.error(error);
    alert("Unable to load the job board. Please try again.");
  }
}

init();
