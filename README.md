# nimbi-body-vrm

The VRM engine of nimbi's bodies: three.js and three-vrm (both MIT) draw a VRM model (0.x or 1.0) from the
chest up, on a transparent background, and show the pose `nimbi-body` works out each frame:

- the head and neck, the spine and chest (swaying, her weight, breathing), arms resting down;
- the mouth as `aa`, the eyes as `blink`, the feeling's expression by the model's own name;
- the gaze through the model's look-at;
- hair and clothes through the model's springs.

Models are the user's own; nothing is shipped. Whether a model may be used this way is for its own terms to say.

## Trying it

```
pnpm install
pnpm page [folder]
```

builds the page and serves it on http://127.0.0.1:7470 with the settings and models from `folder` (default
`data/`, kept out of git). Put `body.json` there with the model next to it:

```json
{ "engine": "vrm", "model": "her.vrm", "neutral": "neutral", "feelings": { "happy": { "expression": "happy" } } }
```

and open `http://127.0.0.1:7470/#token=<a window token with observe>`. The page's console lists the model's
expressions, for `feelings`. `?body=<file>` picks other settings.
