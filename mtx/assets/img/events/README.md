# Event screen art

Used by `mtx/js/screens/event-screens.js` (Random Event, Social Media, Interview).

```
events/
  random-event/   <slug of event name>.webp   e.g. night-market-booth.webp  (EVN_195 "Night Market Booth")
  interview/      <question id>.webp          e.g. INT_7.webp
  social-media/   <post id>.webp              e.g. SOC_3.webp
  <kind>/base.webp                            screen background with no event picture
```

- Size 1920 x 1080 webp, full screen background (Figma frame without its content layers).
- After adding a file, add its key to `ART` in `event-screens.js`. Anything not listed shows `base.webp`.
- Slug = name in lower case, non-letters/digits replaced by `-`.
