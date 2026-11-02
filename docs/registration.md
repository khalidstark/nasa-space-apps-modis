# Cairo registration: our answers

Form: https://panel.spaceappscairo.com/form/form-1792614572-dtjO (linked from spaceappscairo.com/hackathon-registration).
Read on Nov 3 from the form itself. Nothing has been filled in or submitted.

## Deadline and rules that affect us

- **Registration closes Saturday 7 Nov 2026, 11:59 PM Cairo time.** It can't be edited after you submit.
- **Only the team leader fills in the form**, once per team, with every member's details.
- **Every member must also register on the global site** (spaceappschallenge.org), choose **Cairo** as the local event and join the same team. The team name in this form must be **exactly** the team name on the NASA site.
- Teams: 1 to 6 members, at least 1 on-site, at most 5 on-site, at most 1 virtual.
- Check-in: Friday 13 Nov, 8:00 AM sharp at SUT (Sewedy University of Technology). Overnight stay is optional.
- **Pre-built work.** The Hackathon Guide says: "You may review resources and prepare assets in advance, but submitting pre-completed or previously finished projects is strictly prohibited." The form says pre-built work is disqualified. See "Risk" at the end.
- Final submission (Nov 14): no live pitch. A **30-second video or exactly 7 slides** (challenge, solution, why it matters, how it works). Submit the local form first, then the same project on the NASA site. Late submissions are not accepted. (PLAN.md §10 Phase 6 should change to match.)
- Registration video: landscape, max 90 s, English or Arabic, **public YouTube link**. It shows the plan; a finished solution isn't required.

## Step 2 · Team information

| Field | Our answer |
|---|---|
| Team Name (2–100 chars, required) | **[decide together]**, then use the same name on the NASA site. Ideas: `Almatafi`, `One Fire Record`, `Hotspot Harmonizers` |
| Which challenge? | **Harmonization of MODIS and VIIRS Hot Spots** (exact option in the list) |
| Team Leader's Email | [leader's email, one you check often: acceptance comes here] |
| Team Leader's Phone / WhatsApp | [+20 …] |
| How would your team prefer to participate? | **On-site at SUT** |
| Mentorship fields (optional) | **Data Science**, **GIS / Remote Sensing**, **Web Development**, **UI & UX Design** |
| If not selected on-site, participate virtually? | **Yes** |
| Anyone taken part in Space Apps before? | [Yes / No] |

## Step 3 · Create a team

- **Team Photo** (required): one photo of the team together, or a collage. JPG, PNG or WebP, up to 10 MB.
- **Team Members** (1 to 6). For each member:

| Field | Note |
|---|---|
| Full Name (in English) | English letters, spaces, `.` `'` `-` only, exactly as on the ID |
| Email, Phone / WhatsApp | required |
| Nationality | dropdown |
| National ID Number | Egyptians: 14 digits, plus a **photo of the front of the ID** (JPG, PNG or PDF) |
| Passport Number + photo | non-Egyptians instead of the ID |
| Role in the Team | Khalid or partner: one is **Team Leader**, the rest **Team Member** |
| How will this member participate? | **On-site at SUT** (only 1 virtual per team) |
| University / Field of Study / Education Level / T-shirt | optional |

Have ready before you start: the team photo, everyone's ID photos, and every member's English name as written on the ID.

## Step 4 · Upload your project

| Field | Our answer |
|---|---|
| Project Name (3–150 chars) | **Almatafi: one fire record from MODIS and VIIRS** (or the final name) |
| Registration Video Link | [public YouTube link, see the script below] |
| Other Links (optional) | A Google Drive or Canva link to 3–4 slides of the plan (the GitHub repo is private, so don't link it unless you make it public) |
| What type of solution? | **GIS / Remote Sensing (Interactive Map)** |

**Describe Your Idea** (100 to 600 characters; this one is 513 characters, 88 words):

> Problem: MODIS (since 2000) and VIIRS (since 2012) fire hotspots can't be compared directly: VIIRS sees 3-5x more, so a joined record shows a fake jump in 2012. Idea: merge both into one sensor-independent monthly fire record on a global 0.1° grid, shown as a burning calendar for any area. Build: a Python pipeline fits conversion models per region, season and overpass, checked year by year; a FastAPI + map web app shows anomalies and exports CSV, GeoJSON, GeoTIFF. Data: NASA FIRMS MODIS C6.1 and VIIRS 375 m.

## Step 5 · Finish

| Field | Our answer |
|---|---|
| Internet at the venue | tick "I understand and agree". **Bring a mobile hotspot**: the real-data download and the deploy need a stable connection. |
| Rest areas | tick "I understand and agree" (no sleeping areas) |
| Transportation for a small fee? | [Yes / No] |
| Pick-up point (if Yes) | [Ramses / El-Remaya Square / El-Tahrir Square] |
| Info and IDs correct; own work and rules; can't edit after submitting | tick all three, **after** the risk below is settled |

## Registration video script (about 80 seconds, landscape)

Voice-over on screen captures and charts, or one of us talking to camera. Plan only: say what we **will** build at the hackathon.

| Time | On screen | Say |
|---|---|---|
| 0–10 s | NASA FIRMS fire map of the world | "Every day NASA satellites spot thousands of fires. Two instruments do it: MODIS since 2000 and VIIRS since 2012." |
| 10–25 s | Simple chart: yearly hotspot count with a big step in 2012 | "But VIIRS sees three to five times more hotspots for the same fires. Put the two records together and you get a fake jump in 2012, so nobody can say if fires are really rising." |
| 25–45 s | Diagram: MODIS + VIIRS → conversion per region, season, overpass → one record | "We'll merge them into one sensor-independent record. We'll learn how the two sensors relate where they overlap, separately for each region, season and overpass time, and test it year by year." |
| 45–65 s | Mock-up: map, draw an area, years × months calendar heatmap | "Then anyone can draw any area on Earth and get a burning calendar: every month from 2001 to now, with its normal range and how unusual this month is. Results export as CSV, GeoJSON and GeoTIFF." |
| 65–80 s | The Nile Delta in October; Río Negro, Argentina in July | "We'll test it on two real stories: rice-straw burning in the Nile Delta, and the July 2026 fires in Río Negro. Is this fire season normal, or something new?" |
| 80–85 s | Team name + challenge name | "Team [name], Harmonization of MODIS and VIIRS Hot Spots." |

## Risk: work done before the hackathon

The guide allows reviewing resources and preparing assets in advance, but forbids submitting a pre-completed project, and the form says projects must be built during the hackathon. Since Oct 31 we have built a pipeline, an API and tests on mock data (PRs #1 to #16). Before ticking "our project is our own work and follows the rules":

1. Ask the Cairo organizers in writing (email or their Discord) whether pre-hackathon code on mock data counts as "preparing assets". Describe it honestly.
2. Whatever they say, disclose it in the final submission: what existed before Nov 13 and what was built during the event (real data, results, UI, story).
3. If they say it is not allowed, we keep the method and the plan, and rebuild during the event.
