# ClearHead 🌿

A premium-feel web app to help you quit smoking weed — streak tracker, money saved,
15-minute craving timer with breathing circle, daily check-ins, and milestones.
No judgment, just progress. Your data stays on your device (browser localStorage).

## Run it on your phone with Termux

1. Install **Termux** (from F-Droid — the Play Store version is outdated).
2. In Termux:
   ```bash
   pkg update && pkg install git python
   git clone https://github.com/Maki969800/CLEARHEAD-.git
   cd CLEARHEAD-
   python -m http.server 8000
   ```
3. Open Chrome on the same phone and go to `http://localhost:8000`
4. Chrome menu (⋮) → **Add to Home screen** — now it opens like a real app.
5. Stop the server anytime with `Ctrl+C` in Termux.

## Edit it on your phone

```bash
cd CLEARHEAD-
nano index.html   # or style.css / app.js
git add .
git commit -m "Describe your change"
git push
```

First push will ask you to sign in to GitHub. Use a personal access token
(GitHub → Settings → Developer settings → Personal access tokens) as the password.

## Files

- `index.html` — page structure
- `style.css` — premium glass/emerald/gold design
- `app.js` — streak, savings, craving timer, check-ins, milestones

## Roadmap ideas

- [ ] Trigger journal (what made you crave?)
- [ ] Weekly savings goal + reward planner
- [ ] Home-screen widget / notifications
- [ ] Turn into a real Android app (Capacitor or Flutter)
- [ ] Swahili language toggle

> ClearHead is a self-help tracker, not medical advice. If withdrawal feels severe,
> talk to a doctor or a trusted professional.
