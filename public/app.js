const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved");
const count = document.getElementById("count");
const empty = document.getElementById("empty");
const message = document.getElementById("message");

let savedJobs = [];

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  list.innerHTML = "";
  for (const job of jobs) {
    const li = document.createElement("li");
    li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
    const button = document.createElement("button");
    const alreadySaved = savedJobs.some(item => item.id === job.id);
    if (alreadySaved) {
      button.textContent = "Saved";
      button.disabled = true;
    } else {
      button.textContent = "Save";

      button.addEventListener("click", () => {
        saveJob(job.id);
      });
    }
    li.append(button);
    list.append(li);
  }
}

async function showSavedJobs() {
  const res = await fetch("/api/saved");
  savedJobs = await res.json();
  savedList.innerHTML = "";
  count.textContent = savedJobs.length;
  if (savedJobs.length === 0) {
    empty.style.display = "block";
  } else {
    empty.style.display = "none";
  }
  for (const job of savedJobs) {
    const li = document.createElement("li");
    li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.className = "remove-btn";
    button.addEventListener("click", () => {
      removeJob(job.id);
    });
    li.append(button);
    savedList.append(li);
  }
}

async function saveJob(jobId) {
  try {
    message.textContent = "";
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ jobId })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error);
    }
    await showSavedJobs();
    await show(search.value);
  } catch (error) {
    message.textContent = error.message;
  }
}

async function removeJob(jobId) {
  try {
    message.textContent = "";
    const res = await fetch(`/api/saved/${jobId}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error);
    }
    await showSavedJobs();
    await show(search.value);
  } catch (error) {
    message.textContent = error.message;
  }
}

search.addEventListener("input", () => show(search.value));
await showSavedJobs();
show();