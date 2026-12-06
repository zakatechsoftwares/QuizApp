# QuizAp

React Native / Expo assessment and flashcard app with Firebase Authentication, Firestore, Redux Toolkit and role-based navigation.

## Development
- Install the Node version compatible with the existing Expo SDK 49 and run `npm ci`.
- Configure Firebase for the existing app identifiers. Use an Expo development build (native Firebase libraries require one); Expo Go is not sufficient.
- Run `npm start`. Use `npm test -- --runInBand` for pure logic tests.
- Test Android and iOS with a dedicated Firebase staging project before release.

## Security and deployment blockers

1. **Urgent:** A Google Play service-account key was committed to the public Git history. Revoke it in Google Cloud IAM immediately, audit usage and permissions, replace it using a secure secret store/EAS submit credentials, and coordinate history cleanup. Removal from this branch does not revoke it.
2. Checkout is intentionally disabled unless `EXPO_PUBLIC_CHECKOUT_ENDPOINT` is configured. Implement an authenticated HTTPS POST endpoint accepting a currency and returning a hosted `checkoutUrl`; compute the amount/currency and transaction reference server-side, verify the Firebase ID token, bind the payment to the user, independently verify Flutterwave's status, amount, currency and reference, and extend the subscription atomically with idempotency (from max of current expiry and server time). Protect entitlement fields from client writes through Firestore rules. No payment backend or deployed security rules are included.
3. Firebase Dynamic Links shut down on 2025-08-25. Replace group invitations with server-issued role-bound expiring one-time codes and Universal/App Links. The existing invitation client remains legacy; role validation is only a defense in depth.
4. The current data model stores groups, answers, results and membership in owner documents. Firestore rules were not present in the repository. Migrate to separate group/member/question/quiz/attempt collections; keep answer keys private and calculate scores on the server. Enforce roles, assignment, time limits and entitlements on the server. Client-side examination timing/scoring is not a security boundary.
5. Upgrade Expo incrementally, following each release's migration notes, including Firebase, Reanimated, Google Sign-in, ads and store requirements. Do not deploy this branch without native-device and staging Firestore validation.

## Regression checklist
- Sign-in, verification, sign-out, existing/new account, expired subscription and account switching.
- Select/create groups and confirm role-dependent drawer navigation.
- Attempt mixed SBA/MCQ quizzes; check shuffled questions, countdown after backgrounding, and retries after network failures.
- Confirm one saved attempt per submission retry and no navigation before successful persistence.
- Check flashcards, invitations (legacy migration required), registration and password reset.
- Verify entitlement refresh after a server-verified checkout.
