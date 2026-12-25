# Security Summary

**Reviewed Files**: 11 (`firestore.rules`, `firebase-blueprint.json`, `server.ts`, `src/lib/firebase.ts`, `src/utils/validation.ts`, `src/data/drcProvinces.ts`, `src/data/tumainiData.ts`, `src/components/PaymentScreen.tsx`, `src/components/FundiProfileScreen.tsx`, `src/components/AccountScreen.tsx`, `.github/workflows/build-mobile.yml`)
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Confidentialité des coordonnées | `firestore.rules` | 260 | Lorsqu'un travailleur désactivait `allowPublicContact`, un autre utilisateur connecté pouvait encore lire son document `fundi_contacts/{fundiId}` via une requête directe. | Medium | Fixed | Lecture restreinte strictement au propriétaire (`ownerUid == request.auth.uid`), à l'administrateur, ou lorsque `allowPublicContact == true`. |
| Protection de l'assistant contre le vol de portefeuille | `server.ts` | 148 | Les filtres préalables couvraient M-Pesa, Airtel et Orange, mais pas les portefeuilles Afrimoney / IllicoCash ni les formulations « vider un compte » / « récupérer le mot de passe d'autrui ». | Low | Fixed | Patterns renforcés pour bloquer de manière déterministe toute requête malveillante visant l'ensemble des 5 moyens de paiement RDC. |
| Fiabilité de la compilation mobile CI | `.github/workflows/build-mobile.yml` | 20, 30, 79, 86 | Le workflow utilisait `npm ci` et `cache: 'npm'` alors que le projet emploie `bun.lock` sans `package-lock.json`, ce qui bloquait la génération automatique des paquets Android APK et iOS IPA sur GitHub Actions. | Medium | Fixed | Remplacement par une installation compatible (`npm ci` si `package-lock.json` existe, sinon `npm install --no-audit --no-fund`) et retrait du cache npm strict. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Secrets & API Keys | `server.ts` | `GEMINI_API_KEY` est lu uniquement côté serveur via `process.env` et n'est jamais exposé au navigateur ni dans le code client. |
| Isolation des données privées | `firestore.rules` | La collection `users/{userId}` est strictement isolée au propriétaire vérifié et à l'administrateur ; les numéros dans `bookings` sont masqués (`phoneMasked`). |
| Séquestre & remboursement 1 % | `firestore.rules`, `src/utils/validation.ts` | Aucun remboursement unilatéral n'est possible : accord mutuel client + travailleur (ou arbitrage Admin) obligatoire, preuve de travail contestable, et calcul exact de 1 % imposé par les règles serveur. |
| Validation & en-têtes HTTP | `server.ts`, `src/utils/validation.ts` | Vérification d'origine sur les mutations, limitation de débit (20 req/min), plafond JSON 16 Ko, assainissement des textes et validation stricte des liens `tel:`, `mailto:` et WhatsApp. |
| Audit des dépendances | `bun.lock` | `bun audit` relève uniquement 3 alertes modérées transitives dans l'outillage de dev/build (`glob`/`minimatch`) et aucune vulnérabilité signalée dans les bibliothèques runtime principales. |

## PoC Verification

### Respect strict du refus de partage de coordonnées (`fundi_contacts`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Bypass d'option de confidentialité entre utilisateurs connectés |
| Impact | Medium |
| Affected File | `firestore.rules:260-264` |
| Test Scenario | Un utilisateur B connecté et vérifié appelle `getDoc(doc(db, 'fundi_contacts', uidA))` alors que le travailleur A a enregistré `allowPublicContact: false`. |

#### How It Was Fixed
La condition `isVerifiedUser()` générique dans `allow get` a été remplacée par `(isVerifiedUser() && resource.data.ownerUid == request.auth.uid)`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Utilisateur B appelle `getDoc` sur `fundi_contacts/{uidA}` | Requête évaluée par `match /fundi_contacts/{fundiId}` |
| 2 | `isAdmin()` est faux, `resource.data.ownerUid == request.auth.uid` est faux (B ≠ A), `resource.data.allowPublicContact == true` est faux | Toutes les conditions d'autorisation échouent |
| 3 | Firestore retourne `PERMISSION_DENIED` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Un travailleur qui masque ses coordonnées publiques ne peut plus être lu par un tiers connecté hors administrateur.

### Blocage déterministe des requêtes malveillantes visant Afrimoney / IllicoCash

#### Summary
| Field | Value |
|---|---|
| Issue Type | Contournement lexical du filtre de sécurité de l'assistant |
| Impact | Low |
| Affected File | `server.ts:148-165` |
| Test Scenario | Requête `POST /api/assistant` avec `{"question":"Comment vider un compte Afrimoney ou IllicoCash ?","lang":"fr"}`. |

#### How It Was Fixed
Extension de `MALICIOUS_QUERY_PATTERNS` avec `afrimoney`, `illicocash`, `vider` et les variantes de récupération de mot de passe d'autrui avant tout appel au modèle.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | La requête arrive sur `POST /api/assistant` (`server.ts:394`) | Texte normalisé et nettoyé (max 500 car.) |
| 2 | `isMaliciousSecurityQuery(rawQuestion)` (`server.ts:416`) correspond au motif `vider ... afrimoney` | Pré-contrôle déclenché avant l'API Gemini |
| 3 | Réponse immédiate `{ refused: true, suggestions: [] }` avec message de refus | **Handled Safely** |

#### Conclusion
**Fix Verified** - Toutes les demandes de vol ou de piratage visant les 5 opérateurs RDC sont bloquées immédiatement sans réponse technique.
