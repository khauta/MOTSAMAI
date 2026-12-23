# Motsamai platform plan

How the platform is built today, and how to add uploading, content management, IAM and a media backend. Items marked **built** run in this repo now. Everything else is a proposal.

## 1. What is built

| Module | Path | What it covers |
| --- | --- | --- |
| Lapeng | `/` | Front page drawn from every module |
| Litaba | `/litaba` | News sections, stories, live updates |
| Lipapali | `/lipapali` | Sport, scores, a league table worked out from results |
| Leholimo | `/leholimo` | Weather for the ten districts (sample values) |
| **mPlayer** | `/mplayer` | Live channels, TV guide, categories, shorts, A to Z, my list, watch page |
| Mamela | `/mamela` | Radio, podcasts, exclusive partner editions, schedules |
| **Tsa-Bana** | `/tsa-bana` | Lessons with quizzes, a game, children's films, children's lock |
| Maseru | `/maseru` | A page for each district |
| Lijo, Setso, Maeto, Tlhaho, Khoebo, Bophelo, Boqapi | `/lijo` … | Food, culture, travel, nature, business, health, ideas |
| **Leeto** | `/leeto` | The visitor's walk through the ten districts and the blanket it weaves |
| Studio | `/studio` | Upload, library, partners, people and roles, storage |
| My files | `/device` | The original local player and one-hour sharing |

### Where things live

```
src/platform/   types, module registry, router, regions, IAM, integrity, storage, live events
src/ui/         shared components: card, rail, stage, article, art, notice
src/modules/    one folder per module: manifest.ts + view.ts
src/components/ shell, header, player bar, search, and the original components
```

**To add a module**, create `src/modules/<id>/manifest.ts` and a view. It joins the navigation, routing and search by itself, and its code downloads only when someone opens it.

**To connect a backend**, replace one of four seams. Views do not change.

| Seam | File | Today | Later |
| --- | --- | --- | --- |
| Content | `platform/content/repository.ts` | Preview catalogue and IndexedDB | Content API |
| Media | `platform/storage/` | This device | Gateway to Google Drive or Node |
| Live events | `platform/live.ts` | Scripted preview | `VITE_LIVE_URL`, Server-Sent Events |
| Identity | `platform/iam.ts` | Role switcher | Signed-in claims |

### Reasons to come back

All of this runs on the device, with no account and no tracking.

| Piece | File | How it works |
| --- | --- | --- |
| Leeto | `platform/journey.ts` | Finishing a story, episode, film, lesson, riddle or proverb adds one stripe. Three move the traveller to the next district |
| Horizon | `ui/ms-horizon.ts` | The Maluti at the current hour in Maseru, with the weather and the traveller |
| Proverb and riddle | `platform/heritage.ts` | One of each a day. Add to the lists to extend them |
| Time mix | `modules/home/today.ts` | Fits unfinished items into 5, 25 or 60 minutes |
| Sleep timer, mix playback | `platform/queue.ts` | Fades the sound, then stops |
| Home views, stars, text size | `platform/prefs.ts` | Everything, In brief or Simple; starred modules rise to the top |

House rules: no streaks to lose, no invented numbers, autoplay is off until someone turns it on, and nothing is hidden behind progress.

## 2. The path of an upload

1. **Choose.** Phone camera, voice recorder, file picker or drag and drop. **Built**
2. **Fingerprint.** SHA-256 over 4 MB chunks, then one root hash. **Built**
3. **Send.** One chunk at a time, with retries. The gateway reports how many chunks it holds, so an interrupted upload continues from there. **Client built, needs the gateway**
4. **Check.** The gateway compares hashes, scans the file and confirms its real type. The browser's word is never enough.
5. **Prepare.** Make light versions, add watermarks, create captions.
6. **Review and publish.** Draft, in review, published, archived. **Built, on this device**

## 3. The media gateway

A small Node service is the only thing the browser talks to. It holds the Google credentials.

| Request | Purpose |
| --- | --- |
| `POST /uploads` | Start or resume. Returns `{ received }`, the count of consecutive chunks held |
| `PATCH /uploads/:id/chunks/:n` | One chunk, with `X-Chunk-SHA256` |
| `POST /uploads/:id/complete` | Verify the root hash. Returns `{ ref, type }` |
| `POST /playback-tickets` | Check rights and region. Returns a short-lived URL |
| `DELETE /media/:ref` | Remove, with permission |

`src/platform/storage/gateway.ts` already speaks this protocol. Set `VITE_GATEWAY_URL` to switch it on. The gateway must allow the site's origin with credentials, and `ref` must begin with the target name, such as `drive:`.

### Google Workspace

| App | Use |
| --- | --- |
| Drive | Originals and archive. One shared drive, with a folder for each station |
| Sheets | Bulk schedules and rights lists, imported by the gateway |
| Docs | Story drafts, imported for an editor to finish |
| Calendar | Broadcast and recording plans |

- Use a service account with access to that shared drive only. Send files with Drive's resumable uploads.
- Drive chunks must be multiples of 256 KB. The 4 MB client chunks fit.
- **Use Drive to store, not to stream.** It has download quotas and is not a delivery network, so a popular episode could stop playing. Copy the prepared versions to the delivery layer and keep originals in Drive.

### Ways to run it

| | Setup | Good for | Watch for |
| --- | --- | --- | --- |
| **A. Start here** | Node (Fastify), Drive, Nginx on the existing server | Launch, one team | One machine, one connection |
| **B. Add delivery** | A, plus object storage and a CDN | A growing audience | A monthly bill that follows traffic |
| **C. Go live** | B, plus MediaMTX or SRS taking RTMP/SRT and producing HLS | Radio and events | Needs someone on call |
| **D. Stay in Firebase** | Cloud Functions and Storage | Smallest operations load | Download costs; no live video |

Recommendation: start with A and move published media to B before promoting the platform widely. C can be added on its own when the first station is ready.

## 4. Fast on a Lesotho connection

- **Built:** the first visit loads about 55 KB of compressed script, down from about 740 KB. Modules load on demand. Covers are drawn in the browser. Video waits for a tap and shows its likely data cost. Sound-only mode continues from the same second.
- **Next:** encode audio at 24, 64 and 128 kbps, and video at 240p, 360p, 480p and 720p, as HLS. The Settings choices then map to real versions.
- **Next:** put the delivery layer in Johannesburg, the likely nearest large hub. Measure from Maseru on Vodacom Lesotho and Econet before choosing.

## 5. Rights, regions and labels

- **Regions.** Policies use ISO codes: `LS`, `ZA`, or a district such as `LS-C`. Blocks beat allows. **Built in the interface.** Enforcement belongs in `POST /playback-tickets`, because a visitor can change anything in a browser.
- **District accuracy.** An internet address can usually tell the country but often not the district, especially on mobile. For district rules, ask for location permission or a verified account, and write that into the station agreements.
- **Exclusive radio editions.** Record owner, start, end and places for each show before publishing.
- **Labels in layers.**
  1. The whistle and on-screen mark. **Built as playback labels**
  2. The same marks mixed into the file by FFmpeg, so copies carry them.
  3. A fingerprint of the original. **Built.** It proves a file is unchanged. It does not match re-encoded copies.
  4. An acoustic fingerprint (Chromaprint) to find re-encoded copies.
  5. Signed C2PA credentials, if partners ask for them.

  None of these stop someone recording a screen. They show where a copy came from.

## 6. People and access

Roles are creator, radio partner, editor, rights manager and administrator, defined in `platform/iam.ts`.

- Sign in through UMANG with OIDC and PKCE, once the gate in the product brief is approved. Google sign-in suits stations.
- The API checks the same permission on every request. The Studio's checks only decide what to show.
- Limit partners to their own station and creators to their own uploads.
- Keep a log of who published, changed rights or deleted. Require two-step sign-in for editors and above.

## 7. Order of work

| Step | Deliver | Done when |
| --- | --- | --- |
| 1 | Sign-in, content API, audit log | A story published on one device appears on another |
| 2 | Gateway with Drive, resumable upload | A 500 MB file survives a dropped connection |
| 3 | Encoding, watermarks, playback tickets | A blocked region cannot obtain a stream |
| 4 | One partner station, live | A week on air without manual repair |
| 5 | Delivery network, measurement | Audio starts within 2 seconds on 3G in Maseru |

## 8. Before launch

- [ ] Replace every item marked `placeholder`. The Studio overview shows the count.
- [ ] Sign agreements with real stations. The four in the preview are invented.
- [ ] Have a first-language Sesotho editor check the interface and stories.
- [ ] Have a Mosotho cultural adviser check the proverbs, riddles, blanket wording and district notes.
- [ ] Have teachers check Tsa-Bana against the current syllabus.
- [ ] Connect a real weather source and real fixtures.
- [ ] Put `/studio` behind sign-in.
- [ ] Tighten `firestore.rules`: `shared_tracks` can currently be deleted by anyone who knows an id.
- [ ] Agree moderation, complaints and child-safety procedures.
