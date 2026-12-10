# Keep the portable build independent of deployment

Human owner review pending.

The public package builds static member assets and verifies the local Node HTTP routes. Hosting adapters follow a separately approved placement and release. No hosting or Passport behavior is changed here.

Verification: run the repo scan, the Node suite and the static build. The protected-route refusal tests remain in the public suite.
