# Testing and reliability

Run from the repository root:

```bash
npm ci --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
npm ci --prefix backend/functions
npm run build --prefix backend/functions
```

The native Node tests cover explicit voice command routing, crash classification, voice server errors, network failure and microphone permission denial using deterministic mocks. The GitHub Actions [CI workflow](../.github/workflows/ci.yml) runs the same frontend tests/build and Functions build on Node 22. Passing these checks does not prove Firebase rules, production deployment, physical sensors, mobile microphone behaviour or a live ElevenLabs call. Those require separate integration and field tests. See [deployment checklist](DEPLOYMENT.md).
