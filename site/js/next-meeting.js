// Shows the next chapter meeting: second Friday of the month, 2:00 PM Central.
// Without this script the block stays hidden and the Meetings section still gives the rule.

// Optional notes, by meeting date. Add a topic, or skip a meeting that is off:
//   "2027-01-08": { topic: "Passkeys in practice" },
//   "2027-02-12": { cancelled: true },
const MEETING_NOTES = {
};

// The hour, in Central time, when the block moves on to the following meeting.
const MOVE_ON_HOUR = 15;

function nextMeeting(now, notes) {
  const part = {};
  for (const p of new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", hourCycle: "h23",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric",
  }).formatToParts(now)) part[p.type] = Number(p.value);

  for (let ahead = 0; ahead < 24; ahead++) {
    const first = new Date(Date.UTC(part.year, part.month - 1 + ahead, 1));
    const day = 8 + ((5 - first.getUTCDay() + 7) % 7);
    if (ahead === 0 && (part.day > day || (part.day === day && part.hour >= MOVE_ON_HOUR))) continue;
    const date = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day));
    const iso = date.toISOString().slice(0, 10);
    const note = notes[iso] || {};
    if (!note.cancelled) return { iso, date, topic: note.topic || "" };
  }
  return null;
}

function showNextMeeting() {
  const block = document.getElementById("next-meeting");
  const next = nextMeeting(new Date(), MEETING_NOTES);
  if (!block) return;
  block.hidden = !next;
  if (!next) return;
  const time = block.querySelector("time");
  time.dateTime = next.iso;
  time.textContent = next.date.toLocaleDateString("en-US", {
    timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
  const topic = block.querySelector(".next-topic");
  topic.textContent = next.topic ? "Topic: " + next.topic : "";
  topic.hidden = !next.topic;
}

showNextMeeting();
// A tab left open, or restored without reloading, must not keep showing a past meeting.
addEventListener("pageshow", showNextMeeting);
document.addEventListener("visibilitychange", () => { if (!document.hidden) showNextMeeting(); });
