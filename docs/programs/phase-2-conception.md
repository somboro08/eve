# Phase 2 — Conception du modèle de données et des autorisations

**Composant :** Concours et appels à projets — EventFlow Pro  
**Date :** 10 décembre 2026  
**Révision :** 5 — dernière révision documentaire avant implémentation : backfill `ProgramForm.isPrimary` (C15), concurrence des réponses principales (C16), exclusivité des fichiers (C17), audit réel de `EventInvitation` (C18), permissions centralisées (C19).  
**Statut :** proposition soumise à validation finale du schéma. **Aucune migration exécutée. `prisma/schema.prisma` non modifié. Aucune donnée écrite. Aucun fichier déplacé.**

> Document de conception. Les modèles présentés sont une cible, pas l'état du dépôt. Toute application devra être validée explicitement.
>
> Convention de lecture :
> - **[VALIDÉ]** : décision arbitrée par le commanditaire.
> - **[PROPOSÉ]** : précision technique à confirmer avec le schéma.
> - **[OUVERT]** : question résiduelle documentée en §7.3, sans impact bloquant sur la Phase 2.1.
>
> **Révision 3 :** les corrections de cette revue sont regroupées en §3.13.
> **Révision 4 :** les corrections C10 à C14 sont regroupées en §3.14 ; la règle unique de résolution des permissions est en §4.6. Les sections déjà validées ne sont modifiées que lorsque la cohérence technique l'exige.
> **Révision 5 (dernière) :** les corrections C15 à C19 sont regroupées en §3.15 ; le backfill est en §6.3/B.1, la résolution centralisée en §4.6, l'ordre d'implémentation en §10. O14 et O19 sont tranchées sous réserve de leurs tests concurrents.

---

## 1. Diagnostic du schéma actuel

### 1.1 Méthode

- Lecture seule du schéma Prisma, des Server Actions, des routes API et des pages.
- Audit de la base via le client Prisma, sans écriture et sans migration.
- Vérification des usages de `Program.formId`, `ProgramForm`, `FormResponse`, `ProgramApplication`.
- Aucun fichier existant n'a été modifié pendant cette analyse.

### 1.2 Données réellement présentes (10/12/2026)

| Objet | Volume | Commentaire |
|---|---:|---|
| Utilisateurs | 5 | 2 propriétaires de programmes |
| `OrganizationProfile` | 1 | Fiche de profil, non reliée à un programme |
| `IndividualProfile` | 2 | Dont un propriétaire de programme |
| Programmes | 3 | Tous en `DRAFT` |
| `ProgramForm` | 5 | 4 formulaires distincts, 1 partagé par 2 programmes |
| `ProgramPhase` | 0 | Aucune étape existante |
| `ProgramStatus` | 5 | Tous sur un seul programme |
| `ProgramCriterion` | 3 | Tous sur un seul programme |
| `ProgramApplication` | **0** | Aucune candidature n'a jamais été créée |
| `ProgramEvaluation` | **0** | — |
| `ProgramMessage` | **0** | — |
| Formulaires | 30 | Dont 4 rattachés à des programmes |
| Réponses de formulaire | 28 | 6 sur des formulaires de programme |
| Réponses sur formulaires de programme | 6 | 3 complétées, 3 brouillons |
| Réponses complétées avec e-mail exploitable | 3 | 2 sur formulaire mono-programme, 1 sur formulaire partagé |
| Réponses hors programmes | 22 | À ne pas toucher |
| Invitations d'événement | 3 | Modèle distinct, utilisé par les événements |

### 1.3 Constats majeurs

1. **Aucune candidature n'existe.** La route publique `POST /api/forms/[formId]/responses` crée uniquement un `FormResponse`. Elle ne crée jamais de `ProgramApplication`, ne relie aucun candidat, ne déclenche aucun statut ni événement. Les 6 réponses rattachées à des formulaires de programme sont toutes orphelines de ce point de vue.
2. **Double source de vérité pour les formulaires.** `Program.formId` est unique et ne peut représenter qu'un formulaire principal. `ProgramForm` est multiple. Les données réelles prouvent déjà la divergence :
   - programme 1 : `formId` = formulaire B, mais `ProgramForm` contient A et B ;
   - programme 3 : `formId` = formulaire C, mais `ProgramForm` contient C et D ;
   - formulaire C : utilisé par les programmes 2 et 3, impossible à représenter via `Program.formId @unique`.
3. **`createProgramForm` écrit dans les deux systèmes.** `app/programs/actions.ts:229-230` crée `ProgramForm` puis met à jour `Program.formId`. La route `POST /api/programs/[id]/forms` ne met à jour `formId` que s'il est vide. Les deux chemins peuvent diverger.
4. **Pas d'identité candidat.** Le formulaire public identifie le répondant par un UUID stocké dans `localStorage` (`respondentToken`). Aucun lien avec `User`, aucun mécanisme de réclamation, aucune identité réutilisable. L'e-mail est une simple réponse (`respondentEmail`) et reste facultatif.
5. **Cycle de vie incomplet.** `ProgramApplication` ne contient ni référence lisible, ni `submittedAt`, ni `withdrawnAt`, ni `archivedAt`, ni événements. Le statut est uniquement un `statusId` vers une liste libre `ProgramStatus`. `Program.status` est une chaîne libre distincte de `ProgramStatus`.
6. **Sélection embryonnaire.** `ProgramCriterion` est au niveau programme, sans tour ni jury. `ProgramEvaluation` est unique par `(application, évaluateur, critère)` et le score est recalculé à la volée. Aucune décision, aucun classement, aucun historique.
7. **Workflow inexistant.** `ProgramPhase` ne porte que nom, dates et ordre. Pas d'activités, d'objectifs, de consignes, d'intervenants, de livrables, de notifications ni d'historique. 0 ligne concernée.
8. **Pas de modularité.** Aucun modèle d'activation de modules, de configuration de programme ou de modèle de programme. `ProgramType` ne couvre ni hackathon, ni bootcamp, ni programme de mentorat.
9. **Pas d'audit.** Aucun journal d'actions, de changements de statut, de décisions ou de permissions.
10. **Pas de documents, livrables ni communication ciblée.** `ProgramMessage` est un journal d'e-mails unitaires. Pas de documents partagés, de dépôts de fichiers versionnés, de demandes de livrables, d'annonces, d'accusés de lecture ni de modèles.
11. **Autorisations propriétaire uniquement.** Les 21 Server Actions filtrent sur `program.userId`. `Program.responsibleUserId` et `Program.evaluators` existent mais ne sont pas utilisés. Des routes API comme `GET /api/events/[id]/admins` ne vérifient même pas l'appartenance de l'appelant.
12. **Invitations limitées aux événements.** `EventInvitation` est un bon précédent (token, permissions JSON, statut), mais il n'existe rien pour les programmes. Pas d'expiration, de révocation ni de journal.
13. **`OrganizationProfile` n'est pas un tenant.** C'est une fiche 1:1 avec `User`. Aucun modèle `Organization`, `OrganizationMember`, `Member` ou `AuditLog`.
14. **Index insuffisants.** `ProgramApplication` n'a qu'un index sur `programId` ; `ProgramPhase` et `ProgramCriterion` n'ont aucun index ; `ProgramStatus` n'a pas d'unicité de nom par programme ; les recherches par statut, date ou candidat ne sont pas couvertes.

### 1.4 Conséquences pour la cible

- Le modèle doit être **additif** : conserver les colonnes et tables existantes pendant la transition, puis déprécier proprement.
- `ProgramForm` doit devenir la seule source de vérité, avec un formulaire principal identifié et des collectes secondaires.
- La soumission publique doit créer une **candidature** et un **candidat**, pas seulement une réponse.
- Le workflow opérationnel (étapes/activités) doit être **physiquement séparé** du parcours de sélection (tours/critères/décisions).
- Les rôles métier doivent être distincts des permissions techniques, avec des **scopes** par étape, activité, tour ou candidature.
- Toute autorisation doit être vérifiée côté serveur, dans une couche unique.

---

## 2. Schéma conceptuel cible

### 2.1 Principes d'architecture

1. **Tenant explicite, mais optionnel pour le programme.** `Organization` porte l'isolation ; `OrganizationMember` porte les rôles d'organisation. `OrganizationProfile` reste une fiche publique et n'est pas réutilisée comme tenant. **[VALIDÉ]** Un programme peut être **personnel** (`organizationId = null`) ou **rattaché à une organisation** ; l'organisation n'est jamais obligatoire pour tous les utilisateurs. Les programmes historiques conservent `organizationId = null`.
2. **Programme personnel ou organisationnel, sans hiérarchie implicite.** Un programme personnel est administré par son propriétaire (`Program.userId`). Un programme rattaché est administré via `ProgramMember` et des permissions explicites. **[VALIDÉ]** Le fait d'être `OWNER`/`ADMIN` d'une organisation **ne confère aucun droit implicite** sur tous ses programmes : l'accès passe par une délégation explicite et auditée.
3. **Modules activables.** `ProgramModule` active ou désactive chaque domaine (`WORKFLOW`, `FORMS`, `DROPBOX`, `APPLICATIONS`, `SELECTION`, `TEAM`, `DOCUMENTS`, `DELIVERABLES`, `COMMUNICATION`, `REPORTS`, `AUDIT`, `CANDIDATE_SPACE`). L'ajout ultérieur d'un module ne reconstruit pas le programme. **[VALIDÉ]** Le module `SELECTION` est désactivé par défaut et activable par programme.
4. **Workflow ≠ sélection.** `ProgramStage` → `ProgramActivity` décrit la vie opérationnelle. `SelectionRound` → `ProgramCriterion` → `ApplicationReview` → `SelectionDecision` décrit la sélection. Les deux peuvent être liés facultativement (`SelectionRound.stageId`), jamais confondus.
5. **Quatre notions distinctes pour les collectes.**
   - **Formulaire** : `Form` + `FormResponse`, réponses structurées, Form Builder conservé.
   - **Boîte de dépôt** : `ProgramDropbox`, collecte de fichiers et pièces, sans réponses structurées.
   - **Identité personnelle** : `Candidate`, informations réutilisables entre programmes.
   - **Dossier de candidature** : `ProgramApplication`, informations et pièces propres au programme, avec snapshot.
6. **Statut canonique + statut d'affichage.** **[VALIDÉ]** `ApplicationStatus` est l'énumération de cycle de vie utilisée par le code et constitue la **source de vérité métier**. `ProgramStatus` reste une liste personnalisable de libellés/couleurs pour l'interface, avec une **correspondance explicite** (`ProgramStatus.applicationStatus`) vers `ApplicationStatus`. Le premier pilote les règles, le second l'affichage.
7. **Rôles ≠ permissions.** Les rôles sont des modèles métier prédéfinis (`EVALUATOR`, `JURY_PRESIDENT`, etc.). **[VALIDÉ]** Les permissions sont des capacités techniques (`application.view.assigned`, `decision.manage`, etc.). Un rôle agrège des permissions par défaut, jamais l'inverse. Toute exception individuelle (`permissions`/`deniedPermissions`) est explicite et auditée.
8. **Scopes relationnels.** `ProgramMemberScope` restreint un membre à des étapes, activités, tours, équipes ou candidatures. Le filtrage est appliqué en base et côté serveur. Un scope absent signifie « aucune ressource », jamais « toutes les ressources ».
9. **Identité candidat facultative, mais vérifiée quand elle est anonyme.** **[VALIDÉ]** Le compte candidat est facultatif par défaut. Une candidature anonyme exige une **adresse e-mail vérifiée**, sauf configuration explicite contraire (`requireVerifiedEmailForAnonymous`). Aucune fusion automatique de comptes sur la seule base d'un e-mail identique.
10. **Brouillons et reprise sécurisée.** **[VALIDÉ]** Les brouillons sont pris en charge. Un candidat identifié peut enregistrer un dossier avant soumission ; un candidat anonyme dispose d'un mécanisme de reprise par jeton (`ApplicationAccessToken`) sécurisé, expirant et révocable.
11. **Une réponse n'appartient qu'à un dossier.** **[VALIDÉ]** Une `FormResponse` ne peut pas être partagée et modifiée simultanément par plusieurs candidatures. Toute réutilisation passe par une **copie indépendante, explicite et traçable** (`FormResponse.copiedFromId`) ou par l'identité `Candidate`, jamais par un partage mutable.
12. **Audit transversal.** `AuditLog` trace les actions sensibles ; `ProgramApplicationEvent` fournit la chronologie candidat. Les deux sont complémentaires et append-only.
13. **Aucune suppression destructive.** Les entités sensibles utilisent `archivedAt`/statuts plutôt qu'une suppression physique. **[VALIDÉ]** La politique de conservation (durée, archivage, anonymisation, suppression, accès, exceptions légitimes) est configurable et documentée par programme (§5.6).
14. **Stockage privé par défaut pour les données sensibles.** **[VALIDÉ]** `FileAsset` reste l'abstraction unique, mais les pièces de candidature, documents internes et livrables confidentiels sont stockés hors de `public/uploads` et servis uniquement via une route serveur autorisée (§3.8 et §5.4).
15. **Évaluation aveugle configurable.** **[VALIDÉ]** L'évaluation aveugle est facultative, configurable **par programme ou par tour** (`ProgramConfiguration.blindEvaluationMode`, `SelectionRound.blind`), fortement recommandée lorsque le contexte le justifie.
16. **Compatibilité ascendante.** Les modèles et colonnes existants sont conservés pendant la transition ; les renommages (`ProgramPhase` → `ProgramStage`) préservent les données et les dépendances avant toute suppression (§6).

### 2.2 Cartographie des domaines

| Domaine | Entités principales |
|---|---|
| Organisation et accès | `Organization`, `OrganizationMember`, `OrganizationInvitation`, `ProgramMember`, `ProgramMemberScope`, `ProgramInvitation` |
| Programme | `Program`, `ProgramConfiguration`, `ProgramModule`, `ProgramTemplate`, `ProgramSequence` |
| Workflow | `ProgramStage`, `ProgramActivity`, `ProgramSpeaker`, `ProgramActivitySpeaker` |
| Collectes | `ProgramForm`, `ProgramDropbox`, `Form`, `FormResponse` |
| Candidature | `Candidate`, `CandidateEmailVerification`, `CandidateClaim`, `ProgramApplication`, `ProgramApplicationResponse`, `ProgramApplicationEvent`, `ProgramApplicationRevision`, `ApplicationAccessToken`, `ProgramTeam`, `ProgramTeamMember` |
| Sélection | `SelectionRound`, `ProgramCriterion`, `ApplicationReview`, `ApplicationCriterionScore`, `SelectionDecision` |
| Documents et livrables | `FileAsset`, `ProgramDocument`, `ApplicationDocument`, `DeliverableRequest`, `DeliverableSubmission` |
| Communication | `ProgramAnnouncement`, `AnnouncementRecipient`, `CommunicationTemplate`, `ProgramNotificationRule`, `ProgramMessage` |
| Audit | `AuditLog` |

### 2.3 Diagramme des relations

```mermaid
erDiagram
  ORGANIZATION ||--o{ ORGANIZATION_MEMBER : has
  ORGANIZATION ||--o{ PROGRAM : owns
  USER ||--o{ ORGANIZATION_MEMBER : joins
  USER ||--o{ PROGRAM_MEMBER : participates
  PROGRAM ||--o{ PROGRAM_MEMBER : team
  PROGRAM ||--o{ PROGRAM_MODULE : activates
  PROGRAM ||--|| PROGRAM_CONFIGURATION : configures
  PROGRAM ||--o{ PROGRAM_STAGE : contains
  PROGRAM_STAGE ||--o{ PROGRAM_ACTIVITY : schedules
  PROGRAM_ACTIVITY ||--o{ PROGRAM_ACTIVITY_SPEAKER : features
  PROGRAM_SPEAKER ||--o{ PROGRAM_ACTIVITY_SPEAKER : speaks
  PROGRAM ||--o{ PROGRAM_FORM : links
  PROGRAM ||--o{ PROGRAM_DROPBOX : opens
  PROGRAM ||--o{ PROGRAM_APPLICATION : receives
  CANDIDATE ||--o{ PROGRAM_APPLICATION : submits
  CANDIDATE ||--o{ CANDIDATE_EMAIL_VERIFICATION : verifies
  CANDIDATE ||--o{ CANDIDATE_CLAIM : claims
  USER ||--o{ CANDIDATE : owns
  PROGRAM_APPLICATION ||--o{ PROGRAM_APPLICATION_RESPONSE : includes
  PROGRAM_FORM ||--o{ PROGRAM_APPLICATION_RESPONSE : typed_by
  FORM_RESPONSE ||--o| PROGRAM_APPLICATION_RESPONSE : answers
  PROGRAM_APPLICATION ||--o{ APPLICATION_ACCESS_TOKEN : resumes
  PROGRAM_APPLICATION ||--o{ APPLICATION_DOCUMENT : documents
  FILE_ASSET ||--o{ APPLICATION_DOCUMENT : stores
  FILE_ASSET ||--o{ PROGRAM_DOCUMENT : stores
  PROGRAM_APPLICATION ||--o{ PROGRAM_APPLICATION_EVENT : logs
  PROGRAM ||--o{ SELECTION_ROUND : runs
  SELECTION_ROUND ||--o{ PROGRAM_CRITERION : weights
  PROGRAM_APPLICATION ||--o{ APPLICATION_REVIEW : evaluated
  APPLICATION_REVIEW ||--o{ APPLICATION_CRITERION_SCORE : scores
  SELECTION_ROUND ||--o{ SELECTION_DECISION : decides
  PROGRAM ||--o{ DELIVERABLE_REQUEST : asks
  DELIVERABLE_REQUEST ||--o{ DELIVERABLE_SUBMISSION : receives
  PROGRAM ||--o{ PROGRAM_ANNOUNCEMENT : publishes
  PROGRAM_ANNOUNCEMENT ||--o{ ANNOUNCEMENT_RECIPIENT : targets
  PROGRAM ||--o{ AUDIT_LOG : audits
```

---

## 3. Modèles Prisma proposés

> Les modèles ci-dessous sont additifs. Les champs existants non mentionnés sont conservés. Les relations vers `User` ajoutent des champs de relation, sans modifier les données.

### 3.1 Énumérations

```prisma
enum OrganizationRole { OWNER ADMIN MEMBER }
enum OrganizationMemberStatus { ACTIVE SUSPENDED REMOVED }
enum InvitationStatus { PENDING ACCEPTED DECLINED REVOKED EXPIRED }

enum ProgramLifecycle { DRAFT PUBLISHED IN_PROGRESS CLOSED ARCHIVED }

enum ProgramModuleKey {
  WORKFLOW FORMS DROPBOX APPLICATIONS SELECTION TEAM
  DOCUMENTS DELIVERABLES COMMUNICATION REPORTS AUDIT CANDIDATE_SPACE
}

enum ProgramMemberRole {
  OWNER ADMIN COORDINATOR APPLICATIONS_MANAGER COMMUNICATION_MANAGER
  REVIEWER EVALUATOR JURY_MEMBER JURY_PRESIDENT COACH TRAINER
  LOGISTICS_MANAGER OBSERVER
}
enum ProgramMemberStatus { INVITED ACTIVE SUSPENDED REMOVED }
enum ProgramScopeType { STAGE ACTIVITY APPLICATION EVALUATION_ROUND TEAM }
enum ProgramScopeAccess { VIEW EDIT MANAGE }

enum ProgramFormPurpose {
  APPLICATION SCREENING ASSESSMENT FOLLOW_UP IDENTITY DELIVERABLE FEEDBACK OTHER
}
enum IdentityMode { FORM PROFILE BOTH }
enum ApplicationMode { FORM DROPBOX MIXED }

// Révisions 2–3 — identité candidat, stockage, collecte répétable
enum CandidateVerificationStatus { PENDING VERIFIED EXPIRED REVOKED }
enum CandidateVerificationSource { USER_EMAIL_VERIFIED OAUTH_PROVIDER CANDIDATE_EMAIL_VERIFICATION }
enum CandidateClaimStatus { PENDING APPROVED REJECTED EXPIRED }
enum BlindEvaluationMode { OFF PER_PROGRAM PER_ROUND }
enum FileStorageClass { PUBLIC_CDN PRIVATE_ORG PRIVATE_CANDIDATE }
enum FileScanStatus { PENDING CLEAN INFECTED FAILED SKIPPED }
enum RetentionAction { KEEP ARCHIVE ANONYMIZE DELETE }

// Révision 3 — collecte répétable, catégories métier de fichiers
enum ProgramFormCollectionMode { SINGLE REPEATABLE }
enum FileBusinessCategory {
  PUBLIC_MEDIA SHARED_WITH_CANDIDATES INTERNAL_ORG
  CANDIDATE_CONFIDENTIAL DELIVERABLE
}

enum StageType { PREPARATION APPLICATIONS TRAINING MENTORING PITCH FINAL OTHER }
enum StageStatus { PLANNED ACTIVE COMPLETED CANCELLED }
enum ActivityType { WORKSHOP MEETING DEADLINE SUBMISSION PITCH MENTORING EVENT REMINDER OTHER }
enum ActivityStatus { PLANNED SCHEDULED IN_PROGRESS COMPLETED POSTPONED CANCELLED }
enum ActivityChannel { ONSITE ONLINE HYBRID }

enum ApplicationStatus {
  DRAFT SUBMITTED RECEIVED UNDER_REVIEW CHANGES_REQUESTED
  SHORTLISTED WAITLISTED ACCEPTED REJECTED WITHDRAWN DISQUALIFIED ARCHIVED
}
enum ApplicationSource { PUBLIC_FORM STAFF IMPORT }
enum ApplicationEventType {
  CREATED SUBMITTED UPDATED WITHDRAWN STATUS_CHANGED
  DOCUMENT_ADDED DELIVERABLE_SUBMITTED DECISION_RECORDED
  NOTE_ADDED ACCESS_GRANTED ACCESS_REVOKED ARCHIVED RECONSTRUCTED
}

enum SelectionRoundStatus { DRAFT OPEN CLOSED PUBLISHED CANCELLED }
enum SelectionMode { INDIVIDUAL CONSENSUS JURY }
enum ReviewStatus { DRAFT SUBMITTED }
enum EvaluationRecommendation { STRONG_ACCEPT ACCEPT WAITLIST REJECT STRONG_REJECT }
enum SelectionDecisionType { PENDING SHORTLISTED WAITLISTED ACCEPTED REJECTED DISQUALIFIED }

enum DocumentDirection { ORG_TO_CANDIDATE CANDIDATE_TO_ORG INTERNAL }
enum DocumentVisibility { STAFF CANDIDATE PUBLIC }
enum DeliverableRequestStatus { DRAFT OPEN CLOSED CANCELLED }
enum DeliverableSubmissionStatus { SUBMITTED UNDER_REVIEW ACCEPTED REJECTED CHANGES_REQUESTED }
enum AudienceType { ALL APPLICANTS STAGE SELECTED TEAMS EVALUATORS SINGLE_APPLICATION }
enum CommunicationChannel { EMAIL IN_APP BOTH }
enum AnnouncementStatus { DRAFT SCHEDULED SENT CANCELLED }
enum AuditActorType { USER CANDIDATE SYSTEM }
```

### 3.2 Organisation et équipe

#### `Organization`
`id`, `name`, `slug @unique`, `description?`, `logoUrl?`, `website?`, `industry?`, `ownerUserId`, `createdAt`, `updatedAt`.
Relations : `owner User`, `members OrganizationMember[]`, `invitations OrganizationInvitation[]`, `programs Program[]`, `templates ProgramTemplate[]`, `communicationTemplates CommunicationTemplate[]`, `auditLogs AuditLog[]`.
Index : `@@index([ownerUserId])`.

#### `OrganizationMember`
`id`, `organizationId`, `userId`, `role OrganizationRole @default(MEMBER)`, `status OrganizationMemberStatus @default(ACTIVE)`, `invitedById?`, `joinedAt?`, `createdAt`, `updatedAt`.
Contraintes : `@@unique([organizationId, userId])` ; index `@@index([userId, status])`.

#### `OrganizationInvitation`
`id`, `organizationId`, `email`, `role OrganizationRole @default(MEMBER)`, `tokenHash @unique`, `tokenPrefix?` *(8 premiers caractères, pour lookup sans exposer le secret)*, `status InvitationStatus @default(PENDING)`, `invitedById`, `acceptedById?`, `expiresAt`, `usedAt?`, `revokedAt?`, `attempts @default(0)`, `createdAt`, `updatedAt`.
Contraintes : `@@unique([organizationId, email])` ; index `@@index([email, status])`, `@@index([expiresAt])`.

#### `ProgramMember`
`id`, `programId`, `userId`, `role ProgramMemberRole`, `status ProgramMemberStatus @default(ACTIVE)`, `permissions Json?` (grants additifs), `deniedPermissions Json?` (refus explicites), `invitedById?`, `joinedAt?`, `expiresAt?`, `createdAt`, `updatedAt`.
Relations : `program`, `user`, `scopes ProgramMemberScope[]`.
Contraintes : `@@unique([programId, userId, role])` — permet plusieurs rôles par personne (évaluateur + coach). Index : `@@index([userId, status])`, `@@index([programId, role, status])`.

#### `ProgramMemberScope`
`id`, `memberId`, `resourceType ProgramScopeType`, `resourceId String @default("*")`, `accessLevel ProgramScopeAccess @default(VIEW)`, `createdAt`, `revokedAt?`, `revokedById?`, `revokedReason?`.
Contraintes : `@@unique([memberId, resourceType, resourceId])` ; index `@@index([resourceType, resourceId])`, `@@index([revokedAt])`.
`resourceId = "*"` signifie « toutes les ressources de ce type ». Un scope `APPLICATION` limite l'évaluateur ou le coach aux dossiers désignés. Un scope expiré ou `revokedAt` non nul est ignoré à la résolution.

#### `ProgramInvitation`
`id`, `programId`, `email`, `role ProgramMemberRole`, `permissions Json?`, `scope Json?`, `tokenHash @unique`, `tokenPrefix?`, `status InvitationStatus @default(PENDING)`, `invitedById`, `acceptedById?`, `expiresAt`, `usedAt?`, `revokedAt?`, `attempts @default(0)`, `createdAt`, `updatedAt`.
Contraintes : `@@unique([programId, email, role])` ; index `@@index([email, status])`, `@@index([programId, status])`, `@@index([expiresAt])`.
Règles : une invitation acceptée crée un `ProgramMember` ; une révocation passe le statut à `REVOKED` sans supprimer l'historique.

> **Politique unifiée des jetons. [PROPOSÉ]** Les quatre systèmes (`OrganizationInvitation`, `ProgramInvitation`, `CandidateEmailVerification`, `ApplicationAccessToken`) appliquent les mêmes règles :
> 1. **Génération** : 32 octets `crypto.randomBytes(32)`, encodage base64url ; jamais de générateur non cryptographique.
> 2. **Stockage non réversible** : seul `tokenHash` (HMAC-SHA-256 avec un secret serveur dédié) est conservé. `tokenPrefix` sert uniquement au lookup et ne permet pas de reconstituer le jeton.
> 3. **Expiration** obligatoire (`expiresAt`), durée courte et configurable ; un jeton expiré est refusé même si la ligne existe.
> 4. **Révocation** immédiate (`revokedAt`) ; elle est auditée et n'attend pas l'expiration.
> 5. **Usage contrôlé** : invitations et vérifications sont à usage unique (`usedAt`, `attempts` limités) ; `ApplicationAccessToken` a un usage borné (`maxUses`) et peut être renouvelé avec rotation.
> 6. **Comparaison à temps constant** du hash ; les échecs répétés sont limités par IP/compte et journalisés sans le jeton.
> 7. **Aucune journalisation du jeton brut** (logs, erreurs, APM, URL de référent). Le jeton n'existe en clair que dans l'e-mail et la réponse d'émission.
> 8. **Invalidation en cascade** : une nouvelle invitation/vérification invalide les jetons précédents non consommés du même sujet.
>
> **Constat sur l'existant :** `User.emailVerified` existe bien dans le schéma, mais `VerificationToken` (NextAuth) stocke encore `token @unique` en clair et `PasswordResetToken` stocke un hash bcrypt. Ces tables ne font pas partie des quatre systèmes ci-dessus ; elles ne doivent pas être réutilisées pour la vérification candidat. `PasswordResetToken` est déjà haché mais sa route de reset a un défaut de lookup préexistant, hors périmètre de cette phase.

> **Portée des rôles d'organisation. [VALIDÉ]** `OrganizationRole.OWNER`/`ADMIN` donne des droits d'administration de l'**organisation** (membres, facturation, modèles), pas des droits métier sur chaque programme. Pour agir sur un programme, un administrateur d'organisation doit soit être propriétaire du programme (`Program.userId`), soit disposer d'un `ProgramMember` actif, soit recevoir une délégation explicite et auditée. Aucune permission de programme n'est déduite du rôle d'organisation.

### 3.3 Programme, configuration et modules

#### `Program` — modifications
Champs ajoutés :
`organizationId?`, `organization?`, `slug String? @unique`, `templateId?`, `template?`, `lifecycle ProgramLifecycle @default(DRAFT)`.
Relations ajoutées :
`configuration?`, `modules[]`, `members[]`, `invitations[]`, `stages[]`, `activities[]`, `speakers[]`, `dropboxes[]`, `selectionRounds[]`, `announcements[]`, `documents[]`, `deliverableRequests[]`, `notificationRules[]`, `communicationTemplates[]`, `auditLogs[]`, `sequence?`.
Champs dépréciés mais conservés : `status String`, `formId String? @unique`, `responsibleUserId`, `evaluators`, `phases`.
Index ajoutés : `@@index([organizationId, lifecycle])`, `@@index([lifecycle])`.

#### `ProgramConfiguration` (1:1)
`id`, `programId @unique`, `timezone @default("UTC")`, `locale @default("fr")`, `candidatePortalEnabled @default(false)`, `requireCandidateAccount @default(false)`, `allowAnonymousSubmission @default(true)`, `requireVerifiedEmailForAnonymous @default(true)`, `allowGuestDraftResume @default(true)`, `anonymousTokenTtlHours @default(72)`, `allowDrafts @default(true)`, `allowEditAfterSubmit @default(false)`, `editWindowEndsAt?`, `identityMode IdentityMode @default(FORM)`, `applicationMode ApplicationMode @default(FORM)`, `selectionEnabled @default(false)`, `blindEvaluation @default(false)` *(déprécié, alias de `blindEvaluationMode`)*, `blindEvaluationMode BlindEvaluationMode @default(OFF)`, `teamsEnabled @default(false)`, `maxTeamMembers?`, `maxApplicationsPerCandidate @default(1)`, `applicationPrefix?`, `publicInstructions?`, `consentText?`, `notificationSettings Json?`, `retentionDays?` *(durée de conservation active)*, `archiveAfterDays?`, `anonymizeAfterDays?`, `deleteAfterDays?`, `retentionAction RetentionAction @default(ARCHIVE)`, `retentionExceptions Json?` *(exceptions légitimes documentées)*, `createdAt`, `updatedAt`.

> **[VALIDÉ]** `requireVerifiedEmailForAnonymous = true` par défaut : une candidature anonyme sans e-mail vérifié est refusée, sauf si le programme désactive explicitement cette exigence. Un programme qui désactive l'exigence doit documenter sa justification dans sa configuration et l'action est auditée.

#### `ProgramStatus` — modifications
`id`, `programId`, `name`, `color?`, `order @default(0)`, `applicationStatus ApplicationStatus?`, `isSystem @default(false)`, `isFinal @default(false)`, `isDefault @default(false)`, `createdAt`, `updatedAt`.
Contraintes : `@@unique([programId, name])`, `@@unique([id, programId, applicationStatus])` *(support de la FK composite à trois colonnes)* ; index `@@index([programId, order])`, `@@index([programId, applicationStatus])`.
Index partiel : un seul statut d'affichage par défaut par statut canonique :
```sql
CREATE UNIQUE INDEX "ProgramStatus_one_default_per_canonical"
ON "ProgramStatus" ("programId", "applicationStatus")
WHERE "isDefault" = true AND "applicationStatus" IS NOT NULL;
```
**[VALIDÉ]** `ProgramStatus` reste un libellé d'affichage. `applicationStatus` est la **correspondance explicite** vers le statut canonique ; il est obligatoire pour tout statut utilisé dans le workflow de candidature. Un statut sans correspondance ne peut pas être appliqué à un dossier (contrôle serveur). Les 5 statuts existants sont mappés manuellement, jamais par déduction du libellé.

**Plusieurs libellés pour un même statut canonique.** C'est autorisé (ex. « En cours d'examen » et « Comité saisi » pointent tous deux vers `UNDER_REVIEW`). La résolution automatique suit un ordre déterministe : `isDefault = true` d'abord ; sinon `isSystem = true` ; sinon `order` le plus faible ; sinon `name` par ordre alphabétique. Un seul `isDefault` par `(programId, applicationStatus)` est garanti par l'index partiel. Si aucun défaut n'est défini, le serveur choisit le premier selon cet ordre et écrit un avertissement dans l'audit ; l'organisateur est invité à définir un défaut.

**Appartenance du statut au programme. [C10 — PROPOSÉ]** La seule FK `(statusId, status) → ProgramStatus(id, applicationStatus)` garantissait la cohérence identifiant/libellé, pas l'appartenance au **même programme**. La cible utilise une FK composite à trois colonnes :

```sql
-- Support unique (redondant avec la PK, mais requis pour la FK composite)
ALTER TABLE "ProgramStatus"
  ADD CONSTRAINT "ProgramStatus_id_program_status_key"
  UNIQUE ("id", "programId", "applicationStatus");

ALTER TABLE "ProgramApplication"
  ADD CONSTRAINT "ProgramApplication_status_display_fk"
  FOREIGN KEY ("statusId", "programId", "status")
  REFERENCES "ProgramStatus" ("id", "programId", "applicationStatus");
```

Elle garantit en une seule contrainte que le libellé existe, appartient au même `programId` et porte le statut canonique attendu. Avec `MATCH SIMPLE` (défaut PostgreSQL), la contrainte est ignorée dès que `statusId` est `NULL` : un dossier peut donc rester sans libellé, mais un `statusId` non nul est nécessairement cohérent. **Limite Prisma :** l'optionalité mixte (`statusId` nullable, `programId`/`status` requis) interdit de déclarer cette relation dans le DSL ; elle est créée en SQL brut et vérifiée en migration. Si la FK composite n'est pas appliquée, le service `changeApplicationStatus` reste responsable de vérifier `ProgramStatus.programId = ProgramApplication.programId` — cette vérification est alors **applicative**, jamais présentée comme SQL.

#### `ProgramModule`
`id`, `programId`, `key ProgramModuleKey`, `enabled @default(false)`, `config Json?`, `activatedAt?`, `activatedById?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([programId, key])` ; index `@@index([programId, enabled])`.

#### `ProgramTemplate`
`id`, `key @unique`, `name`, `description?`, `type ProgramType?`, `defaultModules Json?`, `defaultStages Json?`, `isSystem @default(false)`, `organizationId?`, `createdAt`, `updatedAt`.
Index : `@@index([organizationId])`.

#### `ProgramSequence`
`programId @id`, `applicationNext Int @default(1)`, `updatedAt`.
Sert à générer une référence atomique (`PRG-2026-000042`) sans collision concurrente.

### 3.4 Workflow opérationnel

#### `ProgramStage`
`id`, `programId`, `name`, `description?`, `type StageType @default(OTHER)`, `status StageStatus @default(PLANNED)`, `order @default(0)`, `startDate?`, `endDate?`, `timezone?`, `location?`, `channel ActivityChannel?`, `audience?`, `objectives?`, `instructions?`, `createdById?`, `createdAt`, `updatedAt`.
Relations : `activities[]`, `forms ProgramForm[]`, `dropboxes[]`, `documents[]`, `deliverableRequests[]`.
Index : `@@index([programId, order])`, `@@index([programId, status, startDate])`.
Migration : reprend `ProgramPhase` (0 ligne). Le renommage de table préserve les données.

#### `ProgramActivity`
`id`, `programId`, `stageId?`, `title`, `description?`, `type ActivityType @default(OTHER)`, `status ActivityStatus @default(PLANNED)`, `startAt?`, `endAt?`, `allDay @default(false)`, `timezone?`, `location?`, `channel ActivityChannel?`, `audience?`, `objectives?`, `instructions?`, `capacity?`, `order @default(0)`, `createdById?`, `createdAt`, `updatedAt`, `cancelledAt?`, `cancellationReason?`.
Index : `@@index([programId, startAt])`, `@@index([stageId, order])`, `@@index([programId, status])`.

#### `ProgramSpeaker`
`id`, `programId`, `userId?`, `name`, `email?`, `phone?`, `organization?`, `title?`, `bio?`, `photoUrl?`, `createdAt`, `updatedAt`.
Index : `@@index([programId])`.

#### `ProgramActivitySpeaker`
`id`, `activityId`, `speakerId`, `role?`, `confirmed @default(false)`, `createdAt`.
Contrainte : `@@unique([activityId, speakerId])` ; index `@@index([speakerId])`.

### 3.5 Formulaires et boîtes de dépôt

#### `ProgramForm` — source de vérité
`id`, `programId`, `formId`, `label?`, `purpose ProgramFormPurpose @default(APPLICATION)`, `order @default(0)`, `isPrimary @default(false)`, `required @default(true)`, `collectionMode ProgramFormCollectionMode @default(SINGLE)`, `minResponses @default(0)`, `maxPerApplication?`, `maxResponses?` *(plafond global, toutes candidatures confondues)*, `opensAt?`, `closesAt?`, `stageId?`, `activityId?`, `audience?`, `createdById?`, `createdAt`, `updatedAt`.
Contraintes : `@@unique([programId, formId])` (existante) ; index `@@index([programId, order])`, `@@index([formId])`, `@@index([stageId])`, `@@index([activityId])`.
Unicité du formulaire principal : index partiel PostgreSQL, non exprimable dans Prisma :
```sql
CREATE UNIQUE INDEX "ProgramForm_one_primary_per_program"
ON "ProgramForm" ("programId") WHERE "isPrimary" = true;
```
**[VALIDÉ]** Un seul `ProgramForm.isPrimary = true` par programme, garanti par l'index partiel **et** par une validation applicative (au plus un formulaire principal, et au moins un formulaire `purpose = APPLICATION` pour qu'un programme accepte des candidatures). Le formulaire principal est celui qui porte les réponses structurées d'entrée ; les formulaires secondaires (identité, éligibilité, évaluation complémentaire) sont liés au dossier via `ProgramApplicationResponse`.

**Modes de collecte. [PROPOSÉ]** `collectionMode` tranche la question des réponses répétables :

| Mode | Usage | Règle d'unicité |
|---|---|---|
| `SINGLE` (défaut) | Un formulaire = une réponse par dossier (identité, éligibilité, formulaire principal) | Couvert par `@@unique([applicationId, programFormId, responseIndex])` avec `responseIndex = 0` imposé |
| `REPEATABLE` | Plusieurs réponses indépendantes au même formulaire dans un même dossier (membres d'équipe, références, projets) | `@@unique([applicationId, programFormId, responseIndex])` ; `responseIndex` croissant |

Le mode `REPEATABLE` n'est autorisé que pour les `purpose` compatibles (`IDENTITY` pour des personnes multiples, `DELIVERABLE`, `OTHER`) ; il est refusé pour le formulaire `isPrimary` d'une candidature individuelle. `minResponses`/`maxPerApplication` bornent la collecte. Le passage de `SINGLE` à `REPEATABLE` est une décision de configuration auditée ; l'inverse exige qu'il ne reste qu'une seule réponse non archivée.

**Chaîne de relations (révisions 2 à 4) :**

```
Program 1 ── N ProgramForm ── 1 Form ── N FormResponse
Program 1 ── N ProgramApplication 1 ── N ProgramApplicationResponse ── 1 FormResponse
```

- `ProgramForm` est la **source de vérité** du rattachement programme ↔ formulaire. `Program.formId` est déprécié.
- `FormResponse` reste la réponse d'un `Form` ; elle ne connaît pas directement le programme.
- `ProgramApplicationResponse` matérialise le lien dossier ↔ réponse ↔ `ProgramForm`, y compris pour la réponse principale.

Correspondance des purposes existants : `APPLICATION` → `APPLICATION`, `SCREENING` → `SCREENING`, `ASSESSMENT` → `ASSESSMENT`, `FOLLOW_UP` → `FOLLOW_UP`, `OTHER` → `OTHER`.

#### `ProgramDropbox`
`id`, `programId`, `stageId?`, `activityId?`, `title`, `description?`, `instructions?`, `required @default(true)`, `opensAt?`, `closesAt?`, `audience?`, `maxFiles @default(1)`, `maxFileSize?` (octets), `allowedMimeTypes Json?`, `status @default("OPEN")`, `createdById?`, `createdAt`, `updatedAt`.
Index : `@@index([programId, status, closesAt])`, `@@index([stageId])`, `@@index([activityId])`.
Les fichiers déposés sont des `ApplicationDocument` liés à `dropboxId`.

### 3.6 Candidat et candidature

#### `Candidate`
`id`, `userId String? @unique`, `email?`, `emailNormalized?`, `emailVerifiedAt?`, `emailVerificationSource CandidateVerificationSource?`, `firstName?`, `lastName?`, `phone?`, `country?`, `locale?`, `profileData Json?`, `claimedAt?`, `mergedIntoId?`, `createdAt`, `updatedAt`.
Relations : `applications[]`, `teamMemberships[]`, `documents[]`, `deliverableSubmissions[]`, `announcementRecipients[]`, `accessTokens[]`, `emailVerifications[]`, `claims[]`.
Index : `@@index([emailNormalized])`, `@@index([userId])`.
Contrainte forte (SQL brut, non exprimable dans Prisma) :
```sql
-- Un e-mail vérifié ne peut appartenir qu'à un seul Candidate.
CREATE UNIQUE INDEX "Candidate_verified_email_unique"
ON "Candidate" ("emailNormalized") WHERE "emailVerifiedAt" IS NOT NULL;
```

**Cycle de vie de l'identité candidat. [VALIDÉ]**

| Cas | Comportement |
|---|---|
| **Candidat avec compte** | `Candidate.userId` renseigné. Un seul `Candidate` par `userId` (`@unique`). La session prouve l'identité du compte, **pas la propriété de l'e-mail** : `emailVerifiedAt` n'est posé que si `User.emailVerified != null`, si le provider OAuth a réellement stocké une vérification, ou après `CandidateEmailVerification`. |
| **Candidat sans compte** | `Candidate.userId = null`. L'e-mail saisi est normalisé (minuscules, trim) et doit être **vérifié** si la configuration l'exige (`requireVerifiedEmailForAnonymous`). Le candidat ne peut pas accéder à l'espace candidat sans jeton de reprise. |
| **Vérification de l'e-mail** | `CandidateEmailVerification` porte un jeton à usage unique, haché, expirant (par défaut 24 h) et limité en tentatives. À la confirmation, `emailVerifiedAt` est posé, `emailVerificationSource = CANDIDATE_EMAIL_VERIFICATION`, et le jeton passe à `VERIFIED`. Un e-mail non vérifié ne peut pas servir de clé d'unicité. |
| **Réclamation ultérieure d'un dossier** | `CandidateClaim` relie un `User` authentifié à un `Candidate` anonyme après preuve de possession de l'e-mail (jeton de vérification ou lien de reprise). La réclamation est **explicite**, passe par `PENDING` puis `APPROVED`/`REJECTED`, et écrit un `AuditLog`. Elle ne copie ni ne fusionne les réponses : elle rattache le dossier existant au compte. |
| **Plusieurs candidatures** | Un même `Candidate` peut soumettre plusieurs `ProgramApplication` dans des programmes différents. La limite par programme est `maxApplicationsPerCandidate`. Les dossiers restent indépendants (statut, réponses, documents). |
| **Prévention des doublons** | Recherche par `userId` d'abord, puis par `emailNormalized` **vérifié**. Si un candidat vérifié existe, réutilisation de son identité (pas de nouveau `Candidate`). Les e-mails non vérifiés ne créent pas de collision d'unicité. |
| **Absence de fusion automatique** | Deux `Candidate` ou deux `User` ne sont **jamais** fusionnés sur la seule base d'une adresse e-mail identique. Une fusion éventuelle est une opération manuelle, administrative, tracée (`mergedIntoId`, `AuditLog`) et réversible par conservation de la source. |

**Constat sur l'authentification réelle. [PROPOSÉ]**

| Élément vérifié dans le code | Constat | Conséquence pour `Candidate` |
|---|---|---|
| `User.emailVerified DateTime?` | Le champ existe dans `prisma/schema.prisma`. | Utilisable comme preuve **si non nul**. |
| Provider Credentials (`app/api/auth/[...nextauth]/options.ts`) | Ne vérifie pas `emailVerified` et ne le renseigne pas. | Un compte e-mail/mot de passe n'est **pas** réputé vérifié. |
| Providers OAuth (Google/GitHub) + `PrismaAdapter` | La vérification dépend du claim fournisseur et du comportement de l'adapter ; elle n'est pas garantie pour tous les comptes. | Ne jamais déduire la vérification de la seule présence de `User.email`. |
| `allowDangerousEmailAccountLinking: true` (Google) | Lie automatiquement un compte OAuth à un compte existant de même e-mail. | **Contradiction avec l'absence de fusion automatique** : à désactiver ou à encadrer (O13). |
| `VerificationToken` (NextAuth) | `token @unique` en clair. | Ne pas réutiliser pour la vérification candidat ; le flux candidat utilise son propre hash. |
| `PasswordResetToken` | Stocke un hash bcrypt, mais la route de reset a un lookup défaillant (hors périmètre). | Ne pas copier ce modèle ; la politique de jetons §3.2 s'applique. |

**Règle de confiance :** `Candidate.emailVerifiedAt` n'est posé que par l'une des trois sources explicites (`emailVerificationSource`) : `USER_EMAIL_VERIFIED` (champ non nul), `OAUTH_PROVIDER` (claim vérifié effectivement persisté), `CANDIDATE_EMAIL_VERIFICATION` (jeton consommé). Toute autre situation laisse `emailVerifiedAt = null`.

**Comptes et adresses multiples :** une personne peut posséder plusieurs `User` (credentials + OAuth, ou deux adresses). Chaque `Candidate` reste rattaché à un seul `userId` ; aucun rattachement croisé n'est déduit de l'e-mail. La réclamation (`CandidateClaim`) et une éventuelle fusion manuelle (O6) sont les seules voies de regroupement.

#### `CandidateEmailVerification`
`id`, `candidateId`, `email`, `tokenHash @unique`, `tokenPrefix?`, `status CandidateVerificationStatus @default(PENDING)`, `expiresAt`, `verifiedAt?`, `usedAt?`, `revokedAt?`, `attempts @default(0)`, `requestedIp?`, `createdAt`.
Contraintes/index : `@@index([candidateId, status])`, `@@index([email])`, `@@index([expiresAt])`.
Le jeton en clair n'est jamais stocké : seul `tokenHash` (HMAC-SHA-256 avec un secret serveur) est conservé. Un nouveau jeton invalide les précédents non consommés.

#### `CandidateClaim`
`id`, `candidateId`, `userId`, `verificationId?`, `status CandidateClaimStatus @default(PENDING)`, `requestedAt`, `decidedAt?`, `decidedById?`, `reason?`, `createdAt`, `updatedAt`.
Contraintes/index : `@@unique([candidateId, userId])`, `@@index([status, requestedAt])`.
Une réclamation approuvée pose `Candidate.userId` (si libre) et `claimedAt` ; elle est refusée si le `Candidate` est déjà rattaché à un autre compte ou si l'e-mail n'est pas vérifié.

#### `ProgramApplication`
`id`, `reference @unique`, `programId`, `candidateId?`, `userId?`, `teamId?`, `formResponseId String?` *(déprécié — voir encadré ci-dessous)*, `status ApplicationStatus @default(DRAFT)`, `statusId?`, `source ApplicationSource @default(PUBLIC_FORM)`, `submittedAt?`, `lastSubmittedAt?`, `withdrawnAt?`, `archivedAt?`, `decision SelectionDecisionType?`, `decisionAt?`, `score?`, `rank?`, `identitySnapshot Json?`, `dataSnapshot Json?`, `eligibility Json?`, `ipAddress?`, `userAgent?`, `createdAt`, `updatedAt`.
Relations : `responses ProgramApplicationResponse[]`, `events[]`, `reviews[]`, `decisions[]`, `documents[]`, `deliverableSubmissions[]`, `notes[]`, `revisions[]`, `accessTokens[]`.
Contraintes/index : `@@unique([id, programId])` *(cible des FK composites)*, `@@index([programId, status])`, `@@index([programId, submittedAt])`, `@@index([candidateId])`, `@@index([teamId])`.
Statut : `ApplicationStatus` est la source de vérité. `statusId` ne porte que l'affichage ; la FK composite `(statusId, programId, status) → ProgramStatus(id, programId, applicationStatus)` (voir §3.3) interdit en base un libellé contradictoire **ou appartenant à un autre programme**. `statusId = null` est autorisé et l'affichage retombe sur le libellé canonique. Si la FK SQL n'est pas appliquée, le service doit vérifier explicitement l'appartenance du statut au programme.

#### `ProgramApplicationResponse`
`id`, `applicationId`, `programId` *(dénormalisé pour intégrité)*, `programFormId`, `formId` *(dénormalisé pour intégrité)*, `formResponseId @unique`, `isPrimary @default(false)`, `responseIndex @default(0)`, `submittedAt?`, `createdAt`.
Contraintes :
- `@@unique([applicationId, programFormId, responseIndex])` — remplace l'ancienne unicité `([applicationId, programFormId])` ; pour `SINGLE`, `responseIndex` vaut toujours `0`.
- `@@unique([id, programId])` — support de FK composite.
Relations composites :
- `application` → `ProgramApplication(id, programId)` ;
- `programForm` → `ProgramForm(id, programId)` **et** `ProgramForm(id, formId)` ;
- `formResponse` → `FormResponse(id, formId)`.
Unicité de la réponse principale par dossier (SQL brut) :
```sql
CREATE UNIQUE INDEX "ProgramApplicationResponse_one_primary_per_application"
ON "ProgramApplicationResponse" ("applicationId") WHERE "isPrimary" = true;
```

**Cardinalité corrigée. [PROPOSÉ]** `ProgramApplicationResponse` ↔ `FormResponse` est **1:1**, pas N:1, puisque `formResponseId` est `@unique`. La cardinalité N:1 du document de révision 2 était erronée.

**Invariants garantis par la base (FK composites) :**

| Invariant | Mécanisme SQL |
|---|---|
| La réponse appartient au formulaire référencé par `ProgramForm` | `ProgramForm @@unique([id, formId])` + `FormResponse @@unique([id, formId])` + FK `(programFormId, formId) → ProgramForm(id, formId)` et `(formResponseId, formId) → FormResponse(id, formId)` |
| Le `ProgramForm` appartient au même programme que le dossier | `ProgramApplication @@unique([id, programId])`, `ProgramForm @@unique([id, programId])`, FK `(applicationId, programId) → ProgramApplication(id, programId)` et `(programFormId, programId) → ProgramForm(id, programId)` |
| Une réponse n'est liée qu'à un seul dossier | `formResponseId @unique` |
| Au plus une réponse principale par dossier | index partiel `(applicationId) WHERE isPrimary = true` |
| Une seule réponse par formulaire en mode `SINGLE` | `@@unique([applicationId, programFormId, responseIndex])` + `responseIndex = 0` contrôlé par trigger ou service (voir §3.13) |

> Ces FK composites rendent inutile une confiance exclusive au service applicatif pour les trois invariants demandés. Le service reste responsable du **au moins un** (formulaire principal présent, réponse principale présente), que la base ne peut pas exprimer par une simple contrainte de colonne.

**Règles de liaison formulaire ↔ dossier. [VALIDÉ]**

1. Le formulaire principal du programme (`ProgramForm.isPrimary = true`, `purpose = APPLICATION`, `collectionMode = SINGLE`) produit la `ProgramApplicationResponse` avec `isPrimary = true` et `responseIndex = 0`. Il en existe **exactement une** pour tout dossier `SUBMITTED`.
2. Les formulaires secondaires `SINGLE` produisent une réponse avec `isPrimary = false` et `responseIndex = 0`.
3. Les formulaires `REPEATABLE` produisent plusieurs réponses avec `isPrimary = false` et `responseIndex = 0..n-1`, dans la limite de `maxPerApplication`.
4. `@@unique([applicationId, programFormId, responseIndex])` garantit l'unicité par slot ; `formResponseId @unique` garantit qu'une `FormResponse` n'est rattachée qu'à **un seul** dossier.
5. Une copie de réponse crée une **nouvelle** `FormResponse` (`copiedFromId` renseigné) et une nouvelle `ProgramApplicationResponse` ; la source reste inchangée.
6. Aucune réponse ne reste ambiguë : soit elle est rattachée à un dossier via `ProgramApplicationResponse`, soit elle est libre (formulaire hors programme, ou brouillon non encore rattaché). Un brouillon rattaché conserve `completedAt = null` et réserve son slot sans créer de doublon à la soumission.
7. L'archivage d'un dossier ne supprime pas les réponses ; elles restent liées et consultables par les personnes autorisées, conformément à la politique de conservation.

**Quatre notions distinctes à ne pas confondre. [PROPOSÉ]**

| Notion | Définition | Effet sur les tables |
|---|---|---|
| **Modification** | Le candidat corrige la réponse existante avant ou après soumission (si `allowEditAfterSubmit`) | Même `FormResponse`, même `ProgramApplicationResponse` ; `ProgramApplicationRevision` + événement `UPDATED` |
| **Nouvelle version** | Instantané daté du dossier ou d'une réponse, conservé pour audit | Nouvelle ligne `ProgramApplicationRevision` (ou `ApplicationDocument.supersedesId` pour un fichier), pas une nouvelle réponse |
| **Nouvelle soumission indépendante** | Le candidat dépose un **second dossier** dans le même programme | Nouveau `ProgramApplication` (nouvelle `reference`), nouvelles réponses ; autorisé seulement si `maxApplicationsPerCandidate > 1` |
| **Collecte répétable** | Plusieurs réponses au **même formulaire** dans le **même dossier** | Plusieurs `ProgramApplicationResponse` avec `responseIndex` distincts, chacune liée à sa propre `FormResponse` ; `ProgramForm.collectionMode = REPEATABLE` |

**Garantie du « exactement une » réponse principale.** L'index partiel garantit « au plus une ». Le « au moins une » est garanti par la transaction de soumission (§5.1) : verrouillage du dossier, vérification qu'un `ProgramForm` principal existe, vérification que la réponse liée porte le bon `formId`, insertion de la réponse principale, comptage `COUNT(*) WHERE isPrimary = true` avant `COMMIT`. Un dossier `DRAFT` peut avoir zéro réponse principale ; un dossier `SUBMITTED` ne le peut pas. La garantie SQL complète exige **deux** triggers différés (réponses **et** dossier), décrits en §3.14 ; sinon la garantie reste **applicative**.

#### `ProgramApplicationEvent`
`id`, `applicationId`, `programId`, `type ApplicationEventType`, `fromStatus?`, `toStatus?`, `actorType AuditActorType @default(SYSTEM)`, `actorUserId?`, `actorCandidateId?`, `message?`, `metadata Json?`, `createdAt`.
Index : `@@index([applicationId, createdAt])`, `@@index([programId, createdAt])`.

#### `ProgramApplicationRevision`
`id`, `applicationId`, `version Int`, `dataSnapshot Json`, `identitySnapshot Json?`, `submittedAt?`, `createdById?`, `createdAt`.
Contrainte : `@@unique([applicationId, version])`.

#### `ApplicationNote`
`id`, `applicationId`, `authorUserId`, `body`, `visibility @default("STAFF")`, `createdAt`, `updatedAt`.
Index : `@@index([applicationId, createdAt])`.

#### `ApplicationAccessToken`
`id`, `applicationId`, `tokenHash @unique`, `tokenPrefix?`, `purpose @default("RESUME")`, `expiresAt`, `lastUsedAt?`, `usedCount @default(0)`, `maxUses?`, `revokedAt?`, `revokedReason?`, `createdFromIp?`, `createdAt`.
Index : `@@index([applicationId, expiresAt])`, `@@index([revokedAt])`.
**[VALIDÉ]** Le jeton de reprise permet à un candidat sans compte de revenir sur **son seul** dossier via un lien signé, sans exposer l'identifiant interne. Règles de sécurité :

- **Non réversible.** Seul `tokenHash` (HMAC-SHA-256 avec un secret serveur) est stocké ; le jeton en clair n'existe que dans l'e-mail ou la réponse HTTP initiale et n'est jamais journalisé.
- **Limité dans le temps.** `expiresAt` obligatoire (durée configurable via `anonymousTokenTtlHours`, par défaut 72 h).
- **Révocable.** `revokedAt` invalide immédiatement le jeton ; la révocation est auditée.
- **Usage borné.** `usedCount`/`maxUses` limitent le rejeu ; un jeton de réclamation (`purpose = CLAIM`) est à usage unique.
- **Portée minimale.** Le jeton ne donne accès qu'à `applicationId` ; il ne donne jamais accès au programme, aux autres dossiers ou aux évaluations.
- **Rotation.** Une nouvelle émission peut révoquer les anciens jetons `RESUME` encore valides pour le même dossier.
- **Comparaison sûre.** La vérification utilise une comparaison à temps constant du hash ; les tentatives échouées sont limitées et journalisées.

#### `ProgramTeam` / `ProgramTeamMember`
`ProgramTeam` : `id`, `programId`, `name`, `code?`, `status @default("ACTIVE")`, `createdAt`, `updatedAt`. Contrainte `@@unique([programId, code])`.
`ProgramTeamMember` : `id`, `teamId`, `candidateId?`, `userId?`, `role @default("MEMBER")`, `status @default("INVITED")`, `invitedAt?`, `joinedAt?`. Contraintes `@@unique([teamId, candidateId])`, `@@unique([teamId, userId])`.

### 3.7 Sélection et évaluation

#### `SelectionRound`
`id`, `programId`, `name`, `description?`, `order @default(0)`, `status SelectionRoundStatus @default(DRAFT)`, `scoringMode SelectionMode @default(INDIVIDUAL)`, `blind @default(false)`, `startsAt?`, `endsAt?`, `minReviews?`, `maxReviews?`, `publishedAt?`, `createdById?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([programId, order])` ; index `@@index([programId, status, startsAt])`.
Les évaluateurs sont affectés via `ProgramMemberScope` (`resourceType = EVALUATION_ROUND`, `resourceId = round.id`).

#### `ProgramCriterion` — modifications
Ajouts : `roundId?`, `round?`, `order @default(0)`, `isActive @default(true)`.
Index : `@@index([programId, roundId, order])`.
`roundId = null` conserve les critères historiques au niveau programme ; ils sont rattachés à un tour lors de l'activation de la sélection.

#### `ApplicationReview`
`id`, `applicationId`, `roundId`, `evaluatorUserId`, `status ReviewStatus @default(DRAFT)`, `recommendation EvaluationRecommendation?`, `overallComment?`, `totalScore?`, `submittedAt?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([applicationId, roundId, evaluatorUserId])` ; index `@@index([roundId, status])`, `@@index([evaluatorUserId])`.

#### `ApplicationCriterionScore`
`id`, `reviewId`, `criterionId`, `score Float`, `comment?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([reviewId, criterionId])` ; index `@@index([criterionId])`.

#### `SelectionDecision`
`id`, `programId`, `roundId?`, `applicationId`, `decision SelectionDecisionType`, `rank?`, `rationale?`, `decidedByUserId`, `decidedAt`, `isFinal @default(false)`, `createdAt`.
Contraintes : `@@unique([applicationId, roundId])` ; index `@@index([programId, decision])`, `@@index([applicationId, decidedAt])`.
Une seule décision finale par candidature, garantie par index partiel :
```sql
CREATE UNIQUE INDEX "SelectionDecision_one_final_per_application"
ON "SelectionDecision" ("applicationId") WHERE "isFinal" = true;
```

### 3.8 Documents, livrables et communication

#### `FileAsset`
`id`, `storageKey @unique`, `storageProvider @default("local")`, `storageBucket?`, `storageClass FileStorageClass @default(PRIVATE_CANDIDATE)`, `businessCategory FileBusinessCategory`, `programId?`, `applicationId?`, `fileName`, `mimeType`, `size Int`, `checksum?`, `scanStatus FileScanStatus @default(PENDING)`, `scanEngine?`, `scanResult?`, `scannedAt?`, `quarantinedAt?`, `uploadedByUserId?`, `uploadedByCandidateId?`, `deletedAt?`, `deletedById?`, `purgeAfter?`, `createdAt`.
Index : `@@index([checksum])`, `@@index([storageClass])`, `@@index([businessCategory])`, `@@index([scanStatus])`, `@@index([programId])`, `@@index([applicationId])`, `@@index([purgeAfter])`.
`FileAsset` reste l'abstraction unique. `businessCategory` décrit **l'usage métier** ; `storageClass` décrit **la classe technique de stockage et de service**. Les deux ne se confondent pas : plusieurs catégories métier peuvent partager une même classe technique.

**Distinction catégorie métier / classe technique. [PROPOSÉ]**

| Catégorie métier (`businessCategory`) | Classe technique (`storageClass`) | Propriété / rattachement | Accès |
|---|---|---|---|
| **Fichiers publics** (`PUBLIC_MEDIA`) | `PUBLIC_CDN` | `ProgramDocument.visibility = PUBLIC` | URL publique, sans donnée personnelle |
| **Documents partagés avec les candidats** (`SHARED_WITH_CANDIDATES`) | `PRIVATE_ORG` | `ProgramDocument` (`CANDIDATE`) | Candidat rattaché à un dossier du programme, via route autorisée |
| **Documents internes de l'organisation** (`INTERNAL_ORG`) | `PRIVATE_ORG` | `ProgramDocument` (`STAFF`) | Membres du programme avec permission et scope |
| **Pièces confidentielles des candidatures** (`CANDIDATE_CONFIDENTIAL`) | `PRIVATE_CANDIDATE` | `ApplicationDocument` (`applicationId`, `candidateId`) | Candidat propriétaire + membres autorisés ; jamais public |
| **Livrables déposés par les candidats** (`DELIVERABLE`) | `PRIVATE_CANDIDATE` | `ApplicationDocument` (`deliverableSubmissionId`) | Candidat propriétaire + membres autorisés ; versionné |

**Cardinalité et exclusivité des fichiers. [C12 — DÉCISION]**

| Question | Décision | Mécanisme |
|---|---|---|
| Cardinalité `FileAsset` ↔ document | **1:1 stricte** : un fichier physique est possédé par **exactement un** `ProgramDocument` **ou** un `ApplicationDocument` | `fileAssetId @unique` sur chaque table porteuse + trigger d'exclusivité |
| Réutilisation d'un `FileAsset` par plusieurs documents | **Interdite** : chaque document crée sa propre ligne `FileAsset` | `fileAssetId @unique` sur chaque table |
| Référence simultanée dans les deux tables | **Interdite** | trigger différé inter-tables (voir ci-dessous) |
| Mécanisme d'exclusivité | **Trigger SQL + contrôle service**, pas deux `UNIQUE` indépendants | détail ci-dessous |

> **Deux `UNIQUE` indépendants ne garantissent rien entre deux tables.** `ProgramDocument.fileAssetId @unique` et `ApplicationDocument.fileAssetId @unique` empêchent seulement les doublons **à l'intérieur** de chaque table. Rien n'empêche la même valeur d'exister dans les deux. L'exclusivité inter-tables exige un mécanisme supplémentaire.

**Mécanisme retenu : verrou du `FileAsset` + triggers de contrainte différés. [C17 — DÉCISION]**

Un trigger seul ne suffit pas. Deux transactions peuvent insérer le même `FileAsset` dans deux tables différentes sans voir l'écriture non validée de l'autre : chacune constate que « l'autre table est vide » et valide. L'exclusivité exige donc un **point de sérialisation** : la ligne `FileAsset` elle-même.

```sql
CREATE OR REPLACE FUNCTION assert_file_asset_single_owner() RETURNS trigger AS $$
DECLARE
  v_ids    text[];
  v_id     text;
  v_owner  text;
  v_category "FileBusinessCategory";
BEGIN
  -- Verrous déterministes : OLD puis NEW, triés, dédupliqués.
  v_ids := ARRAY(
    SELECT DISTINCT x
    FROM unnest(ARRAY[
      CASE WHEN TG_OP = 'UPDATE' THEN OLD."fileAssetId" END,
      NEW."fileAssetId"
    ]) AS x
    WHERE x IS NOT NULL
    ORDER BY x
  );

  FOREACH v_id IN ARRAY v_ids LOOP
    -- Advisory lock : couvre aussi le cas où la ligne n'existe pas encore
    PERFORM pg_advisory_xact_lock(hashtextextended(v_id, 0));
    PERFORM 1 FROM "FileAsset" WHERE "id" = v_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'FileAsset % inexistant au moment du rattachement', v_id;
    END IF;
  END LOOP;

  -- Après les verrous, la lecture voit les écritures concurrentes validées (READ COMMITTED).
  IF TG_TABLE_NAME = 'ProgramDocument' THEN
    SELECT 'ApplicationDocument' INTO v_owner
    FROM "ApplicationDocument" WHERE "fileAssetId" = NEW."fileAssetId" LIMIT 1;
  ELSE
    SELECT 'ProgramDocument' INTO v_owner
    FROM "ProgramDocument" WHERE "fileAssetId" = NEW."fileAssetId" LIMIT 1;
  END IF;

  IF v_owner IS NOT NULL THEN
    RAISE EXCEPTION 'FileAsset % déjà rattaché à %', NEW."fileAssetId", v_owner;
  END IF;

  -- Catégorie métier compatible avec la table porteuse.
  SELECT "businessCategory" INTO v_category FROM "FileAsset" WHERE "id" = NEW."fileAssetId";
  IF TG_TABLE_NAME = 'ProgramDocument'
     AND v_category NOT IN ('PUBLIC_MEDIA', 'SHARED_WITH_CANDIDATES', 'INTERNAL_ORG') THEN
    RAISE EXCEPTION 'FileAsset % (%) ne peut pas être rattaché à ProgramDocument', NEW."fileAssetId", v_category;
  END IF;
  IF TG_TABLE_NAME = 'ApplicationDocument'
     AND v_category NOT IN ('CANDIDATE_CONFIDENTIAL', 'DELIVERABLE') THEN
    RAISE EXCEPTION 'FileAsset % (%) ne peut pas être rattaché à ApplicationDocument', NEW."fileAssetId", v_category;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER "ProgramDocument_file_single_owner"
AFTER INSERT OR UPDATE OF "fileAssetId" ON "ProgramDocument"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_file_asset_single_owner();

CREATE CONSTRAINT TRIGGER "ApplicationDocument_file_single_owner"
AFTER INSERT OR UPDATE OF "fileAssetId" ON "ApplicationDocument"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_file_asset_single_owner();
```

**Pourquoi cela sérialise réellement.** Les deux transactions demandent le même advisory lock puis la même ligne `FileAsset` : la seconde attend. À son réveil, sous `READ COMMITTED`, son `SELECT` suivant voit la ligne insérée et validée par la première, et lève l'exception. Sans ce verrou, la vérification `EXISTS` serait faite sur un snapshot qui ignore l'écriture concurrente — c'est précisément la course que le trigger initial ne couvrait pas.

**`UPDATE` et changement de `fileAssetId`.** Le trigger ne se déclenche que sur `INSERT` et `UPDATE OF "fileAssetId"`. Un `UPDATE` qui change `fileAssetId` verrouille **l'ancien et le nouveau** identifiant, triés, avant de vérifier : libérer l'ancien est licite, réutiliser un identifiant déjà possédé ne l'est pas. Un `UPDATE` qui ne touche pas `fileAssetId` ne déclenche rien : il ne peut pas créer de conflit d'exclusivité.

**Ordre des verrous.** Les identifiants sont triés lexicalement et dédupliqués. Pour une opération qui touche plusieurs fichiers (import, restauration), le service applique le même ordre. Un ordre déterministe unique évite les interblocages croisés ; si PostgreSQL en détecte un malgré tout, la transaction est annulée (`40P01`) et rejouée par la couche service.

**Suppression.** Un trigger `AFTER DELETE` n'est pas nécessaire : supprimer un document libère l'identifiant, il ne crée aucun conflit. La ligne `FileAsset` n'est jamais supprimée par cascade depuis le document : le lien est porté par le document, et la purge de l'asset est un job séparé.

**Cycle de vie d'un `FileAsset` : exclusivité ≠ obligation de rattachement.**

| Étape | `scanStatus` / état | Propriétaire autorisé | Rattachement obligatoire ? |
|---|---|---|---|
| Upload (clé de quarantaine) | `PENDING`, `quarantinedAt` renseigné | aucun | **Non** — le fichier vient d'être créé |
| Analyse en cours | `PENDING` | aucun | **Non** |
| Analyse terminée saine | `CLEAN` | aucun | **Non**, mais `purgeAfter` planifie le nettoyage des orphelins |
| Analyse infectée / échouée | `INFECTED`, `FAILED` | aucun | **Non** — jamais téléchargeable, jamais rattachable |
| Rattachement à un document | `CLEAN` | **exactement un** | **Oui, au plus tard au `COMMIT`** |
| Détachement / suppression logique | `deletedAt` renseigné | zéro (libéré) | Non |
| Purge physique | ligne supprimée | — | — |

Un `FileAsset` peut donc exister **temporairement sans propriétaire** pendant l'upload, la quarantaine et l'analyse. L'obligation de propriétaire naît au moment du rattachement : un `FileAsset` référencé par un document doit avoir exactement un propriétaire au `COMMIT`, et un document ne peut référencer qu'un asset `CLEAN`. Un asset jamais rattaché est un **orphelin licite mais temporaire** : un job de purge supprime les lignes sans document dont `purgeAfter < now()` et `deletedAt IS NULL`, après une période de grâce. **L'exclusivité (au plus un propriétaire) est garantie par le trigger ; l'obligation (exactement un propriétaire) est une règle de service contrôlée au rattachement, pas une propriété de l'exclusivité.**

**Appartenance du fichier au programme et au dossier.** L'exclusivité ne dit rien de la cohérence de portée. Elle est garantie par des FK composites :

```sql
-- Supports d'unicité
ALTER TABLE "FileAsset" ADD CONSTRAINT "FileAsset_id_programId_key"     UNIQUE ("id", "programId");
ALTER TABLE "FileAsset" ADD CONSTRAINT "FileAsset_id_applicationId_key" UNIQUE ("id", "applicationId");

-- Un fichier de dossier appartient au même dossier et au même programme
ALTER TABLE "FileAsset"
  ADD CONSTRAINT "FileAsset_application_program_fk"
  FOREIGN KEY ("applicationId", "programId") REFERENCES "ProgramApplication" ("id", "programId");

ALTER TABLE "ProgramDocument"
  ADD CONSTRAINT "ProgramDocument_file_program_fk"
  FOREIGN KEY ("fileAssetId", "programId") REFERENCES "FileAsset" ("id", "programId");

ALTER TABLE "ApplicationDocument"
  ADD CONSTRAINT "ApplicationDocument_application_program_fk"
  FOREIGN KEY ("applicationId", "programId") REFERENCES "ProgramApplication" ("id", "programId");

ALTER TABLE "ApplicationDocument"
  ADD CONSTRAINT "ApplicationDocument_file_application_fk"
  FOREIGN KEY ("fileAssetId", "applicationId") REFERENCES "FileAsset" ("id", "applicationId");

ALTER TABLE "ApplicationDocument"
  ADD CONSTRAINT "ApplicationDocument_file_program_fk"
  FOREIGN KEY ("fileAssetId", "programId") REFERENCES "FileAsset" ("id", "programId");
```

Ces FK supposent `ApplicationDocument.programId` (dénormalisé, comme `ProgramApplicationResponse.programId`) et les supports `UNIQUE (id, programId)` de `ProgramApplication`. Avec `MATCH SIMPLE`, une FK est ignorée si l'une de ses colonnes est `NULL` : la contrainte `FileAsset_scope_coherent` ci-dessous rend `programId`/`applicationId` obligatoires pour les catégories concernées, ce qui empêche ce contournement.

```sql
ALTER TABLE "FileAsset" ADD CONSTRAINT "FileAsset_scope_coherent" CHECK (
  ("businessCategory" = 'PUBLIC_MEDIA' AND "storageClass" = 'PUBLIC_CDN'
     AND "applicationId" IS NULL)
  OR ("businessCategory" IN ('SHARED_WITH_CANDIDATES', 'INTERNAL_ORG')
     AND "storageClass" = 'PRIVATE_ORG'
     AND "programId" IS NOT NULL AND "applicationId" IS NULL)
  OR ("businessCategory" IN ('CANDIDATE_CONFIDENTIAL', 'DELIVERABLE')
     AND "storageClass" = 'PRIVATE_CANDIDATE'
     AND "programId" IS NOT NULL AND "applicationId" IS NOT NULL)
);
```

**Tests PostgreSQL concurrents obligatoires.**

| # | Scénario (deux sessions) | Attendu |
|---:|---|---|
| 1 | Insertion du même `FileAsset` dans `ProgramDocument` et `ApplicationDocument` | La seconde transaction attend puis échoue |
| 2 | Même insertion, mais la première est annulée (`ROLLBACK`) | La seconde réussit |
| 3 | `UPDATE` d'un document vers un `fileAssetId` déjà possédé | Rejet |
| 4 | `UPDATE` libérant l'ancien `fileAssetId` vers un nouveau libre | Accepté, OLD puis NEW verrouillés |
| 5 | Document pointant un `FileAsset` d'un autre programme | Rejet par la FK composite |
| 6 | `ApplicationDocument` pointant un `FileAsset` d'un autre dossier | Rejet par la FK composite |
| 7 | `ProgramDocument` pointant un asset `CANDIDATE_CONFIDENTIAL` | Rejet par le contrôle de catégorie |
| 8 | Asset orphelin nettoyé après `purgeAfter` | Supprimé ; aucun document ne le référence |
| 9 | Suppression du document | Asset libéré, aucune erreur |
| 10 | Deux documents distincts sur deux assets distincts, en parallèle | Aucun blocage croisé |

**Règles de propriété et de rattachement. [PROPOSÉ]**

1. Un `FileAsset` est rattaché à **un seul** propriétaire logique : `ProgramDocument` **ou** `ApplicationDocument`. `fileAssetId` est `@unique` dans chacune des deux tables ; l'exclusivité inter-tables est garantie par les triggers différés ci-dessus, jamais par la seule somme des deux `UNIQUE`.
2. `FileAsset.programId` est obligatoire pour les catégories `SHARED_WITH_CANDIDATES`, `INTERNAL_ORG`, `CANDIDATE_CONFIDENTIAL` et `DELIVERABLE`, et doit correspondre au programme du document porteur (FK composite). `FileAsset.applicationId` est obligatoire pour `CANDIDATE_CONFIDENTIAL`/`DELIVERABLE` et doit correspondre au dossier porteur (FK composite). `PUBLIC_MEDIA` reste sans `applicationId`.
3. `businessCategory = PUBLIC_MEDIA` est la seule catégorie autorisée à `PUBLIC_CDN` ; toute autre catégorie sur `PUBLIC_CDN` est refusée par le service et signalée en audit.
4. Un changement de `businessCategory` ou de `storageClass` est une opération administrative auditée ; il ne déplace pas physiquement le fichier sans job dédié.
5. **Pas de déduplication partagée.** Un même contenu binaire (même `checksum`) peut exister dans deux `FileAsset` distincts ; la déduplication physique éventuelle relève du stockage, jamais du partage d'une ligne `FileAsset` entre deux documents.

**Règles de stockage, validation et suppression.**

1. **Hors de `public/uploads`.** Les catégories `PRIVATE_ORG` et `PRIVATE_CANDIDATE` sont stockées hors du répertoire public (bucket privé ou dossier non servi par Next.js). Un accès direct au chemin de stockage est refusé.
2. **Vérification serveur à chaque téléchargement.** La route `GET /api/files/[fileAssetId]` (ou signée) vérifie session/jeton, permission, scope, appartenance au dossier, `deletedAt`, `scanStatus` et cohérence `storageClass`. Aucune confiance au client.
3. **Validation à l'upload.** Taille maximale, `allowedMimeTypes`, extension et nom de fichier normalisés, refus des exécutables, vérification de la signature de fichier, calcul du `checksum`.
4. **Analyse antivirus et quarantaine.** Tout fichier est écrit d'abord sous une clé de quarantaine (`quarantine/...`) avec `scanStatus = PENDING` et `quarantinedAt`. Il n'est servi qu'après passage à `CLEAN`. Un fichier `INFECTED`/`FAILED` reste bloqué, n'est jamais téléchargeable, et est signalé ; `scanEngine`, `scanResult` et `scannedAt` sont conservés pour l'audit.
5. **Suppression logique puis physique.** `deletedAt`/`deletedById` marquent la suppression ; `purgeAfter` planifie la purge physique selon la politique de conservation, après vérification qu'aucune obligation légale (`retentionExceptions`) ne l'exige. La suppression logique est immédiate, la purge physique est un job séparé et audité.
6. **URLs signées courtes.** Pour un stockage objet, l'URL signée est générée à la demande, de courte durée, et n'est jamais persistée en base. Une URL signée ne contourne jamais le contrôle de permission : elle est émise après ce contrôle.
7. **Isolement.** Un `FileAsset` n'est rattaché qu'à un seul propriétaire logique (`ProgramDocument` **ou** `ApplicationDocument`). L'exclusivité inter-tables est garantie par le verrou et le trigger différé décrits ci-dessus ; l'appartenance au programme et au dossier est garantie par les FK composites. Le service conserve un contrôle en amont pour produire un message métier, sans jamais remplacer la garantie SQL.
8. **Fichiers existants dans `public/uploads`.** Aucun déplacement tant que le backend de stockage privé et le fournisseur antivirus ne sont pas arbitrés (O2/O11). L'inventaire est en lecture seule : checksum, propriétaire probable, sensibilité. Les fichiers sans donnée personnelle peuvent rester publics. Les fichiers liés à un candidat sont **signalés** et leur accès restreint ; leur migration physique est planifiée après décision, jamais improvisée pendant la Phase 2.1.

#### `ProgramDocument`
`id`, `programId`, `stageId?`, `activityId?`, `title`, `description?`, `fileAssetId @unique`, `category?`, `visibility DocumentVisibility @default(STAFF)`, `publishedAt?`, `createdById`, `createdAt`, `updatedAt`.
Index : `@@index([programId, createdAt])`, `@@index([stageId])`, `@@index([activityId])`.
Document descendant : organisation → candidats. La visibilité `CANDIDATE` déclenche l'accès depuis l'espace candidat. `visibility = PUBLIC` n'est autorisé que si le `FileAsset` associé a `storageClass = PUBLIC_CDN` ; un document `PRIVATE_ORG` ne peut pas être marqué public par simple changement de visibilité (contrôle serveur).

#### `ApplicationDocument`
`id`, `applicationId`, `programId` *(dénormalisé pour l'intégrité de portée)*, `candidateId?`, `uploadedByUserId?`, `fileAssetId @unique`, `category?`, `documentType?`, `direction DocumentDirection @default(CANDIDATE_TO_ORG)`, `visibility DocumentVisibility @default(STAFF)`, `status @default("SUBMITTED")`, `version @default(1)`, `supersedesId?`, `deliverableSubmissionId?`, `dropboxId?`, `createdAt`, `updatedAt`.
Index : `@@index([applicationId, createdAt])`, `@@index([programId])`, `@@index([candidateId])`, `@@index([deliverableSubmissionId])`, `@@index([dropboxId])`.
Chaque dépôt crée une nouvelle version ; l'ancienne reste consultable via `supersedesId`. Les pièces de candidature utilisent `storageClass = PRIVATE_CANDIDATE` et ne sont jamais servies depuis un chemin public. Le service de téléchargement revérifie `applicationId`, `candidateId` et le scope de l'appelant.

#### `DeliverableRequest`
`id`, `programId`, `stageId?`, `activityId?`, `title`, `description?`, `instructions?`, `dueAt?`, `required @default(true)`, `audience AudienceType @default(APPLICANTS)`, `status DeliverableRequestStatus @default(DRAFT)`, `maxFiles @default(1)`, `allowedMimeTypes Json?`, `createdById`, `createdAt`, `updatedAt`.
Index : `@@index([programId, status, dueAt])`, `@@index([stageId])`, `@@index([activityId])`.
Demande ascendante : l'organisation demande un travail aux candidats.

#### `DeliverableSubmission`
`id`, `requestId`, `applicationId`, `candidateId?`, `status DeliverableSubmissionStatus @default(SUBMITTED)`, `submittedAt?`, `reviewedByUserId?`, `reviewedAt?`, `feedback?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([requestId, applicationId])` ; index `@@index([applicationId])`, `@@index([status])`.
Les versions de fichiers sont portées par `ApplicationDocument` + `version`.

#### `ProgramAnnouncement`
`id`, `programId`, `title`, `body`, `audience AudienceType`, `stageId?`, `applicationId?`, `status AnnouncementStatus @default(DRAFT)`, `scheduledAt?`, `sentAt?`, `channels CommunicationChannel @default(EMAIL)`, `requiresReadReceipt @default(false)`, `createdById`, `createdAt`, `updatedAt`.
Index : `@@index([programId, status, scheduledAt])`.

#### `AnnouncementRecipient`
`id`, `announcementId`, `candidateId?`, `userId?`, `applicationId?`, `email?`, `deliveredAt?`, `readAt?`, `createdAt`.
Contrainte : `@@unique([announcementId, email])` ; index `@@index([candidateId, readAt])`, `@@index([applicationId])`.

#### `CommunicationTemplate`
`id`, `organizationId?`, `programId?`, `key`, `name`, `channel CommunicationChannel @default(EMAIL)`, `subject`, `bodyHtml`, `bodyText?`, `locale @default("fr")`, `variables Json?`, `isSystem @default(false)`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([programId, key, locale])` ; index `@@index([organizationId])`.

#### `ProgramNotificationRule`
`id`, `programId`, `eventKey String`, `channel CommunicationChannel`, `templateId?`, `audience AudienceType`, `offsetMinutes?`, `enabled @default(true)`, `createdById?`, `createdAt`, `updatedAt`.
Contrainte : `@@unique([programId, eventKey, channel, audience])` ; index `@@index([programId, enabled])`.

#### `ProgramMessage` — modifications
Ajouts : `announcementId?`, `applicationId?`, `templateId?`, `channel CommunicationChannel @default(EMAIL)`, `providerMessageId?`, `error?`, `scheduledAt?`, `sentAt?`. `senderId` devient nullable pour les messages système.
Index ajoutés : `@@index([programId, createdAt])`, `@@index([announcementId])`, `@@index([applicationId])`.

### 3.9 Audit

#### `AuditLog`
`id`, `organizationId?`, `programId?`, `actorType AuditActorType @default(USER)`, `actorUserId?`, `actorCandidateId?`, `action String`, `entityType String`, `entityId?`, `before Json?`, `after Json?`, `metadata Json?`, `ipAddress?`, `userAgent?`, `createdAt`.
Index : `@@index([programId, createdAt])`, `@@index([organizationId, createdAt])`, `@@index([entityType, entityId])`, `@@index([actorUserId, createdAt])`.
Le journal est append-only. Aucune Server Action ne doit exposer une mise à jour ou une suppression d'audit.

### 3.10 Modifications des modèles existants

| Modèle | Décision | Détail |
|---|---|---|
| `Program` | **Conservé et étendu** | `organizationId?`, `slug?`, `templateId?`, `lifecycle`; `status`, `formId`, `responsibleUserId`, `evaluators`, `phases` dépréciés. |
| `ProgramForm` | **Conservé, devient la source de vérité** | `purpose` typé, `isPrimary`, `collectionMode`, fenêtres, liens étape/activité, `@@unique([id, programId])` et `@@unique([id, formId])`. |
| `ProgramPhase` | **Remplacé par `ProgramStage`** | 0 ligne. Renommage de table avec conservation des données. |
| `ProgramStatus` | **Conservé comme liste d'affichage** | `applicationStatus`, `isSystem`, `isFinal`, `isDefault` ; `@@unique([id, programId, applicationStatus])` pour la FK composite ; un défaut par canonique. |
| `ProgramCriterion` | **Conservé et rattaché aux tours** | `roundId?`, `order`, `isActive`. Les critères historiques restent au niveau programme. |
| `ProgramApplication` | **Conservé et refondu** | Référence, candidat, statut canonique, dates, snapshots, événements. `formResponseId` devient nullable, **déprécié**, et perd son `@unique` ; la réponse principale passe par `ProgramApplicationResponse.isPrimary`. |
| `ProgramApplicationResponse` | **Nouveau, source unique des réponses de dossier** | Porte la réponse principale (`isPrimary`) et les secondaires ; index partiel d'unicité par dossier. |
| `Candidate` | **Nouveau** | Identité facultative, e-mail normalisé et vérifié, pas de fusion automatique. |
| `CandidateEmailVerification` | **Nouveau** | Jetons de vérification hachés, expirants, à tentatives limitées. |
| `CandidateClaim` | **Nouveau** | Réclamation explicite et auditée d'un dossier anonyme par un compte. |
| `ApplicationAccessToken` | **Nouveau** | Reprise sécurisée, hash non réversible, expiration, révocation, usage borné. |
| `FileAsset` | **Nouveau** | Abstraction de stockage, `storageClass` privé/public, analyse et suppression logique. |
| `ProgramEvaluation` | **Déprécié** | Remplacé par `ApplicationReview` + `ApplicationCriterionScore`. 0 ligne. Table conservée jusqu'à la phase de nettoyage. |
| `ProgramMessage` | **Conservé et étendu** | Journal de communication, lien annonce/candidature/modèle, canaux, statuts. |
| `Form` | **Conservé sans changement structurel** | Le Form Builder reste la source de création. Ajout de relations de lecture seulement si nécessaire. |
| `FormResponse` | **Conservé, enrichi** | `copiedFromId?` pour les copies explicites ; `@@unique([id, formId])` pour la FK composite ; la réponse principale d'un dossier reste unique via `ProgramApplicationResponse`. |
| `User` | **Conservé, relations ajoutées** | Organisations, membres de programme, candidat, revues, décisions, audit, fichiers. `emailVerified` existe mais n'est pas garanti par Credentials : aucune confiance implicite. |
| `OrganizationInvitation` / `ProgramInvitation` | **Nouveaux, jetons hachés** | `tokenHash @unique` au lieu de `token` ; expiration, usage unique, révocation, préfixe de lookup. |
| `EventInvitation` | **Conservé, non modifié** | Jeton en clair (`token`, ligne 616) mais **jamais validé par le code** : voir l'audit C18 ci-dessous. Aucun modèle de jeton à reprendre, aucune migration de données. |

#### `EventInvitation.token` — audit réel [C18]

**Preuves lues dans le dépôt (aucune base interrogée).**

| Question | Constat | Preuve |
|---|---|---|
| Le jeton est-il utilisé ? | **Non.** Aucune lecture ni comparaison de `token` n'existe. | `app/api/notifications/[notificationId]/accept/route.ts:29` et `decline/route.ts:29` cherchent par `id`; `app/api/events/[id]/admins/route.ts:32,69,145,150` utilisent `eventId`/`email`/`id`. Aucun fichier `app/**` dont le nom contient « invit » ; aucune occurrence `where: { token }`. |
| Durée de validité | **Aucune.** Pas de champ `expiresAt`. | Modèle `EventInvitation` (lignes 608-623) : `status`, `token`, `createdAt`, `updatedAt` seulement. |
| Révocation | **Par suppression de ligne** uniquement. | `DELETE /api/events/[id]/admins` : `deleteMany({ where: { eventId, email } })` ou `delete({ where: { id: invitationId } })`. Un `upsert` remet `status = "PENDING"` et **conserve le même `token`** (la valeur par défaut ne s'applique qu'à la création). |
| Usage unique | **Non garanti par le jeton.** Le contrôle `status !== "PENDING"` est un *check-then-act* non atomique : deux acceptations concurrentes peuvent toutes deux lire `PENDING`. | `accept/route.ts:33-56` : lecture puis `update` inconditionnel. L'ajout de l'admin étant un `connect`, le doublon est idempotent, mais la course n'est pas empêchée par le jeton. |
| Opérations de validation | Aucune validation de jeton. La seule « validation » est la possession de la notification et le statut `PENDING`. | `data.type === "EVENT_ADMIN"` + `invitationId` + `notification.userId === session.user.id`. |
| Exposition | Le jeton est renvoyé tel quel par `GET /api/events/[id]/admins`, qui exige une session mais **ne vérifie pas l'appartenance de l'appelant à l'événement**. | `admins/route.ts:32-40` : `findMany` complet, `invitations` sérialisées sans `select`. |

**Conséquence.** Le jeton est aujourd'hui un **secret mort** : généré, stocké en clair, exposé, jamais vérifié. Il ne peut donc pas servir de preuve d'authentification, mais il constitue une fuite d'information réelle (jetons, e-mails, permissions, statuts) tant que la route `GET` reste permissive. Le risque est classé **Moyen**, pas « faible » : son impact nul *aujourd'hui* dépend entièrement de l'absence d'un futur chemin de validation. Toute réutilisation ultérieure de ce champ, ou tout ajout d'un lien contenant `token`, en ferait un risque **Élevé**.

**Décisions.** `EventInvitation` reste **strictement inchangé** dans cette mission (ni colonne, ni contrainte, ni code). Les quatre nouveaux modèles (`OrganizationInvitation`, `ProgramInvitation`, `CandidateEmailVerification`, `ApplicationAccessToken`) sont créés directement en `tokenHash` et ne reprennent ni ce champ ni cette politique. La correction de la route `GET` et l'éventuelle conversion de `EventInvitation` sont des sujets séparés, hors périmètre, à traiter avant toute mise en production.
| `OrganizationProfile` | **Conservé, non transformé en tenant** | Reste une fiche publique 1:1. `Organization` est le vrai tenant. |
| `ProgramType` | **Étendu** | Ajout `HACKATHON`, `BOOTCAMP`, `MENTORING`, `OTHER` (valeurs additives). |

### 3.11 Contraintes et index indispensables

| Table | Contrainte / index | Raison |
|---|---|---|
| `OrganizationMember` | `@@unique([organizationId, userId])` | Un membre par organisation |
| `ProgramMember` | `@@unique([programId, userId, role])` | Multi-rôles sans doublon |
| `ProgramMemberScope` | `@@unique([memberId, resourceType, resourceId])` | Scope unique par ressource |
| `ProgramModule` | `@@unique([programId, key])` | Un module activé une fois |
| `ProgramForm` | `@@unique([programId, formId])` + index partiel `isPrimary` + `@@unique([id, programId])`, `@@unique([id, formId])` | Pas de doublon, un seul formulaire principal, support des FK composites |
| `ProgramApplication` | `reference @unique`, `@@unique([id, programId])`, index `(programId, status)`, `(programId, submittedAt)`, `(candidateId)` | Référence, files d'attente, espace candidat, FK composite |
| `ProgramApplicationResponse` | `@@unique([applicationId, programFormId, responseIndex])`, `formResponseId @unique`, index partiel `isPrimary` | Un slot par formulaire, une réponse par dossier, une seule principale |
| `ProgramStatus` | `@@unique([programId, name])`, `@@unique([id, programId, applicationStatus])`, index partiel `isDefault` | Libellé unique, FK de statut cohérent **et dans le même programme**, défaut unique par canonique |
| `OrganizationInvitation` / `ProgramInvitation` | `tokenHash @unique`, index `(expiresAt)` | Jetons non réversibles, expirants |
| `ApplicationReview` | `@@unique([applicationId, roundId, evaluatorUserId])` | Une revue par évaluateur et par tour |
| `ApplicationCriterionScore` | `@@unique([reviewId, criterionId])` | Une note par critère |
| `SelectionDecision` | `@@unique([applicationId, roundId])` + index partiel `isFinal` | Une décision finale |
| `ProgramDocument` / `ApplicationDocument` | `fileAssetId @unique` dans chaque table + trigger d'exclusivité inter-tables | 1:1 avec `FileAsset` ; un fichier ne peut être référencé par les deux tables |
| `Candidate` | index `(emailNormalized)`, index partiel unique e-mail vérifié | Prévention des doublons sans fusion automatique |
| `CandidateClaim` | `@@unique([candidateId, userId])` | Une réclamation par candidat et par compte |
| `ApplicationAccessToken` | `tokenHash @unique`, index `(applicationId, expiresAt)` | Reprise sûre, révocable et expirante |
| `FileAsset` | `storageKey @unique`, référencé par **au plus un** document, index `(storageClass)`, `(scanStatus)` | 1:1 exclusif avec un document ; stockage privé et analyse |
| `AuditLog` | index `(programId, createdAt)`, `(entityType, entityId)` | Consultation et investigation |
| `ProgramSequence` | `programId @id` | Atomicité des références |

### 3.12 Vérification de cohérence des relations Prisma

Cette section vérifie chaque relation sensible introduite ou modifiée. Elle répond directement à la demande de cohérence « réponses / dossiers / candidats / fichiers ».

| Relation | Cardinalité cible | Clé / contrainte | Point de vigilance |
|---|---|---|---|
| `Program` → `ProgramForm` | 1:N | `ProgramForm.programId` | Un seul `isPrimary = true` par programme (index partiel). |
| `ProgramForm` → `Form` | N:1 | `ProgramForm.formId` | `Form` peut être partagé entre programmes ; c'est `ProgramForm` qui porte le contexte. |
| `Form` → `FormResponse` | 1:N | `FormResponse.formId` | Existant, inchangé. |
| `ProgramApplication` → `ProgramApplicationResponse` | 1:N | `applicationId` | Contient **toutes** les réponses, principale incluse. |
| `ProgramApplicationResponse` ↔ `FormResponse` | **1:1** | `formResponseId @unique` | Une `FormResponse` n'appartient qu'à un seul dossier ; cardinalité corrigée (révision 2 indiquait N:1 à tort). |
| `ProgramApplicationResponse` → `ProgramForm` | N:1 | `programFormId` + `formId` | `@@unique([applicationId, programFormId, responseIndex])` ; FK composite `(programFormId, formId)` et `(programFormId, programId)` garantissent le bon formulaire et le bon programme. |
| `ProgramApplication` → `Candidate` | N:1 nullable | `candidateId` | Un candidat peut avoir plusieurs dossiers. |
| `Candidate` → `User` | 1:1 nullable | `userId @unique` | Un compte = un candidat ; un candidat anonyme a `userId = null`. |
| `Candidate` → `CandidateEmailVerification` | 1:N | `candidateId` | Jetons hachés, expirants, révocables. |
| `Candidate` → `CandidateClaim` | 1:N | `candidateId` | `@@unique([candidateId, userId])`. |
| `ProgramApplication` → `ApplicationAccessToken` | 1:N | `applicationId` | Jeton limité au dossier, expirant et révocable. |
| `ApplicationDocument` → `FileAsset` | **1:1** | `fileAssetId @unique` | `storageClass = PRIVATE_CANDIDATE`, route serveur obligatoire ; exclusivité inter-tables par trigger. |
| `ProgramDocument` → `FileAsset` | **1:1** | `fileAssetId @unique` | `PUBLIC_CDN` seulement si `visibility = PUBLIC` ; exclusivité inter-tables par trigger. |
| `DeliverableSubmission` → `ApplicationDocument` | 1:N | `deliverableSubmissionId` | Versionnement par `version` + `supersedesId`. |
| `ProgramApplication` → `ApplicationDocument` | 1:N | `applicationId` | Aucun document orphelin ; suppression logique. |
| `ProgramApplication` → `ProgramApplicationEvent` | 1:N | `applicationId` | Chronologie append-only. |
| `SelectionRound` → `SelectionDecision` | 1:N | `roundId?` | Une décision finale par dossier via index partiel. |
| `ProgramMember` → `ProgramMemberScope` | 1:N | `memberId` | Scope absent = aucune ressource. |

**Incohérences identifiées et résolues dans cette révision :**

1. **Double emplacement de la réponse principale.** `ProgramApplication.formResponseId` **et** `ProgramApplicationResponse.isPrimary` pouvaient désigner deux réponses différentes. → La source unique est désormais `ProgramApplicationResponse.isPrimary` ; l'ancienne colonne devient nullable, dépréciée, sans `@unique`.
2. **`Candidate.email @unique` vs absence de fusion.** Une unicité globale sur un e-mail non vérifié permettait un blocage ou un rattachement implicite. → Unicité partielle **uniquement** sur `emailNormalized` quand `emailVerifiedAt` est renseigné.
3. **`FileAsset` sans visibilité de stockage.** Rien ne distinguait un logo public d'une pièce d'identité. → `storageClass` explicite + route de téléchargement autorisée.
4. **`ProgramApplication.status` vs `statusId`.** Risque de divergence. → `ApplicationStatus` pilote les règles ; la FK composite `(statusId, programId, status) → ProgramStatus(id, programId, applicationStatus)` interdit en base un libellé contradictoire ou appartenant à un autre programme, en plus du contrôle applicatif et de l'audit.
5. **`DeliverableSubmission` sans lien fichier direct.** Les fichiers restaient implicites. → Versionnement porté par `ApplicationDocument.deliverableSubmissionId` + `version`.
6. **Absence de garantie cross-programme.** Une clé étrangère simple (`programFormId`, `applicationId`, `candidateId`, `memberId`) ne prouve pas l'appartenance au même `programId`. → Les FK composites de §3.13 garantissent l'appartenance au programme pour `ProgramApplicationResponse` ; les autres tables sensibles restent contrôlées par le service et pourront recevoir le même traitement en Phase 2.1.

### 3.13 Corrections révision 3, invariants et contraintes SQL

Cette section regroupe les corrections demandées par la revue technique et distingue clairement ce qui est garanti **par PostgreSQL** de ce qui reste **applicatif**.

#### Corrections effectuées

| # | Correction | Portée |
|---:|---|---|
| C1 | Cardinalité `ProgramApplicationResponse` ↔ `FormResponse` corrigée de **N:1 à 1:1** (`formResponseId @unique`) | Documentation + schéma |
| C2 | Ajout des **FK composites** garantissant formulaire, programme et réponse | Base de données |
| C3 | Garantie **exactement une** réponse principale pour un dossier soumis (transaction + double trigger différé, C11) | Base + application |
| C4 | Introduction de `ProgramForm.collectionMode` (`SINGLE`/`REPEATABLE`) et remplacement de l'unicité par `([applicationId, programFormId, responseIndex])` | Schéma + service |
| C5 | `OrganizationInvitation` et `ProgramInvitation` passent de `token` à `tokenHash` ; politique unifiée des quatre systèmes de jetons | Schéma + service |
| C6 | Statut canonique unique garanti par FK composite `(statusId, programId, status)` et opération unique `changeApplicationStatus` | Base + service |
| C7 | Identité : `User.emailVerified` réel, mais Credentials non vérifiant ; aucune confiance implicite ; `emailVerificationSource` | Service |
| C8 | Séparation explicite **catégorie métier / classe technique** de fichiers, quarantaine et protection de l'existant | Schéma + service |
| C9 | Ordre de priorité des permissions formalisé (restrictions système > propriétaire sans scope > membre actif > deny > grant > rôle > refus), scope comme filtre obligatoire | Service |

#### Invariants garantis au niveau SQL

| Invariant | Mécanisme |
|---|---|
| Une `FormResponse` n'est liée qu'à un seul dossier | `UNIQUE ("formResponseId")` |
| La réponse appartient au `Form` du `ProgramForm` | `UNIQUE ("ProgramForm"."id", "formId")`, `UNIQUE ("FormResponse"."id", "formId")`, FK `("programFormId", "formId")` et `("formResponseId", "formId")` |
| Le `ProgramForm` et le dossier sont du même programme | `UNIQUE ("ProgramApplication"."id", "programId")`, `UNIQUE ("ProgramForm"."id", "programId")`, FK `("applicationId", "programId")` et `("programFormId", "programId")` |
| Au plus une réponse principale par dossier | index unique partiel `("applicationId") WHERE "isPrimary"` |
| Un seul formulaire principal par programme | index unique partiel `("programId") WHERE "isPrimary"` |
| Un seul statut d'affichage par défaut par couple programme/statut canonique | index unique partiel `("programId", "applicationStatus") WHERE "isDefault"` |
| Le libellé `statusId` correspond au statut canonique `status` et appartient au même programme | FK composite `("statusId", "programId", "status") → "ProgramStatus"("id", "programId", "applicationStatus")` |
| Un e-mail vérifié n'appartient qu'à un `Candidate` | index unique partiel `("emailNormalized") WHERE "emailVerifiedAt" IS NOT NULL` |
| Une décision finale unique par dossier | index unique partiel `("applicationId") WHERE "isFinal"` |
| Un slot de réponse unique par formulaire et par dossier | `UNIQUE ("applicationId", "programFormId", "responseIndex")` |
| Un `FileAsset` n'appartient qu'à un seul document, dans une seule des deux tables | `fileAssetId @unique` dans chaque table + verrou et triggers différés inter-tables (C12/C17) |

#### Invariants non exprimables par une simple contrainte de colonne

| Invariant | Raison | Contrôle |
|---|---|---|
| Un dossier `SUBMITTED` possède **au moins une** réponse principale | Une contrainte de colonne ne peut pas compter les lignes | verrou du dossier + comptage transactionnel `COUNT(*) = 1` ; **double trigger différé** pour une garantie SQL (C11/C16) |
| Un dossier `SUBMITTED` est complet | Dépend des champs, de la configuration et des formulaires requis | service `validateApplicationCompleteness` |
| Le mode `SINGLE` impose `responseIndex = 0` | La contrainte d'unicité ignore `ProgramForm.collectionMode` (autre table) | trigger ou service ; contrôle de `collectionMode` avant insertion |
| Un `FileAsset` n'est servi qu'après `CLEAN` | Dépend du moteur d'analyse externe | service de téléchargement + `scanStatus` |
| Un scope expiré/révoqué est inopérant | Dépend de l'heure et de l'état | résolution à chaque requête, pas de cache persistant |
| Les transitions de statut sont autorisées | Table métier explicite | `APPLICATION_STATUS_TRANSITIONS` |
| Aucune fusion automatique de comptes | Règle produit | `CandidateClaim` + audit ; pas de job de fusion |

#### DDL illustratif (à revoir, non exécuté)

```sql
-- Uniques supports des FK composites
ALTER TABLE "ProgramApplication" ADD CONSTRAINT "ProgramApplication_id_programId_key" UNIQUE ("id", "programId");
ALTER TABLE "ProgramForm"        ADD CONSTRAINT "ProgramForm_id_programId_key"        UNIQUE ("id", "programId");
ALTER TABLE "ProgramForm"        ADD CONSTRAINT "ProgramForm_id_formId_key"            UNIQUE ("id", "formId");
ALTER TABLE "FormResponse"       ADD CONSTRAINT "FormResponse_id_formId_key"           UNIQUE ("id", "formId");
ALTER TABLE "ProgramStatus"      ADD CONSTRAINT "ProgramStatus_id_program_status_key" UNIQUE ("id", "programId", "applicationStatus");

-- FK composites : même programme, même formulaire, même réponse
ALTER TABLE "ProgramApplicationResponse"
  ADD CONSTRAINT "PAR_application_program_fk"
  FOREIGN KEY ("applicationId", "programId") REFERENCES "ProgramApplication" ("id", "programId");

ALTER TABLE "ProgramApplicationResponse"
  ADD CONSTRAINT "PAR_form_program_fk"
  FOREIGN KEY ("programFormId", "programId") REFERENCES "ProgramForm" ("id", "programId");

ALTER TABLE "ProgramApplicationResponse"
  ADD CONSTRAINT "PAR_form_form_fk"
  FOREIGN KEY ("programFormId", "formId") REFERENCES "ProgramForm" ("id", "formId");

ALTER TABLE "ProgramApplicationResponse"
  ADD CONSTRAINT "PAR_response_form_fk"
  FOREIGN KEY ("formResponseId", "formId") REFERENCES "FormResponse" ("id", "formId");

-- Statut d'affichage cohérent, dans le même programme
ALTER TABLE "ProgramApplication"
  ADD CONSTRAINT "ProgramApplication_status_display_fk"
  FOREIGN KEY ("statusId", "programId", "status")
  REFERENCES "ProgramStatus" ("id", "programId", "applicationStatus");

-- Index partiels
CREATE UNIQUE INDEX "ProgramForm_one_primary_per_program"
  ON "ProgramForm" ("programId") WHERE "isPrimary" = true;
CREATE UNIQUE INDEX "ProgramApplicationResponse_one_primary_per_application"
  ON "ProgramApplicationResponse" ("applicationId") WHERE "isPrimary" = true;
CREATE UNIQUE INDEX "Candidate_verified_email_unique"
  ON "Candidate" ("emailNormalized") WHERE "emailVerifiedAt" IS NOT NULL;
CREATE UNIQUE INDEX "ProgramStatus_one_default_per_canonical"
  ON "ProgramStatus" ("programId", "applicationStatus")
  WHERE "isDefault" = true AND "applicationStatus" IS NOT NULL;
```

**Réponse principale : trois niveaux à ne pas confondre. [C11 — PROPOSÉ]**

| Niveau | Portée | Mécanisme |
|---|---|---|
| **Au plus une** | Tout dossier, à tout moment | Index unique partiel `("applicationId") WHERE "isPrimary" = true` — garanti SQL |
| **Au moins une** | Dossier `SUBMITTED` uniquement | Transaction de soumission (§5.1) **ou** trigger différé — applicatif ou SQL selon l'option retenue |
| **Exactement une** | Invariant global attendu | Nécessite **les deux** mécanismes sur **tous les chemins** |

Un trigger placé uniquement sur `ProgramApplicationResponse` ne couvre pas le chemin où un dossier passe à `SUBMITTED` **sans insertion ni modification de réponse** : il ne verrait alors aucune ligne et laisserait passer un dossier incohérent. Il ne couvre pas non plus l'insertion directe d'un dossier déjà `SUBMITTED` (reconstruction `STAFF`). Pour prétendre à une garantie SQL complète, il faut **deux triggers différés**, sur les réponses **et** sur le dossier :

**[C16 — DÉCISION] `applicationId` est immuable après création.** Déplacer une réponse d'un dossier à un autre n'est pas une opération métier légitime : elle contournerait l'historique, les snapshots et l'audit du dossier source. Une réponse mal rattachée doit être supprimée puis recréée dans une transaction explicite, jamais déplacée par un `UPDATE`. Cette décision supprime le cas où deux dossiers seraient concernés par une même écriture et rend l'ordre des verrous trivial.

```sql
CREATE OR REPLACE FUNCTION assert_primary_response_count() RETURNS trigger AS $$
DECLARE
  v_application_id text;
  v_primary_count  integer;
  v_status         "ApplicationStatus";
BEGIN
  IF TG_TABLE_NAME = 'ProgramApplicationResponse' THEN
    IF TG_OP = 'DELETE' THEN
      v_application_id := OLD."applicationId";
    ELSE
      -- Invariant : applicationId ne change jamais après création.
      IF TG_OP = 'UPDATE' AND NEW."applicationId" IS DISTINCT FROM OLD."applicationId" THEN
        RAISE EXCEPTION 'applicationId est immuable pour la réponse %', NEW."id"
          USING HINT = 'Supprimer la réponse erronée et la recréer sur le bon dossier dans une transaction explicite.';
      END IF;
      v_application_id := NEW."applicationId";
    END IF;
  ELSE
    IF TG_OP = 'DELETE' THEN
      RETURN NULL; -- suppression du dossier : les réponses sont supprimées en cascade
    END IF;
    v_application_id := NEW."id";
  END IF;

  IF v_application_id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Verrou de la ligne parente AVANT tout comptage : sérialise les écrivains concurrents.
  PERFORM 1 FROM "ProgramApplication" WHERE "id" = v_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL; -- dossier supprimé dans la même transaction
  END IF;

  SELECT "status" INTO v_status FROM "ProgramApplication" WHERE "id" = v_application_id;
  IF v_status = 'DRAFT' THEN
    RETURN NULL; -- un brouillon peut n'avoir aucune réponse principale
  END IF;

  SELECT COUNT(*) INTO v_primary_count
  FROM "ProgramApplicationResponse"
  WHERE "applicationId" = v_application_id AND "isPrimary" = true;

  IF v_primary_count <> 1 THEN
    RAISE EXCEPTION 'Dossier % : % réponse(s) principale(s), exactement 1 attendue', v_application_id, v_primary_count;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Chemin 1 : ajout / retrait / bascule d'une réponse
CREATE CONSTRAINT TRIGGER "PAR_exactly_one_primary"
AFTER INSERT OR UPDATE OR DELETE ON "ProgramApplicationResponse"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_primary_response_count();

-- Chemin 2 : insertion du dossier et changement de statut (DRAFT → SUBMITTED, reconstruction STAFF)
CREATE CONSTRAINT TRIGGER "ProgramApplication_exactly_one_primary"
AFTER INSERT OR UPDATE OF "status" ON "ProgramApplication"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_primary_response_count();
```

Les deux triggers sont `DEFERRABLE INITIALLY DEFERRED` : la vérification a lieu au `COMMIT`, ce qui autorise l'ordre « dossier puis réponses » ou l'inverse dans une même transaction. Ils couvrent l'insertion, la modification, la suppression et le déplacement interdit des réponses, ainsi que l'insertion et le changement de statut du dossier.

**Stratégie de concurrence (à ne pas confondre avec un simple `COUNT`).** Un `COUNT(*)` isolé ne protège de rien : deux transactions peuvent compter zéro avant que l'une des deux n'insère. La garantie repose sur trois mécanismes complémentaires :

1. **Verrou du dossier parent.** Toute écriture (insertion de réponse, bascule `isPrimary`, transition de statut) acquiert d'abord `SELECT … FROM "ProgramApplication" WHERE id = :id FOR UPDATE`. C'est ce verrou — et non le comptage — qui sérialise les écrivains. Le service applique le même verrou avant d'écrire ; le trigger le reprend comme filet de sécurité.
2. **Index unique partiel.** `("applicationId") WHERE "isPrimary" = true` rejette la seconde réponse principale au niveau de l'index, y compris entre transactions concurrentes : la seconde insertion attend la fin de la première.
3. **Trigger différé au `COMMIT`.** Sous `READ COMMITTED`, chaque instruction prend un nouveau snapshot. Après l'attente du verrou, le `SELECT COUNT(*)` du trigger voit donc les écritures validées par la transaction concurrente, puis vérifie `= 1` sur l'état final. Le différé autorise l'ordre dossier → réponses dans une même transaction sans faux positif.

**Si `applicationId` devait un jour devenir modifiable**, il faudrait verrouiller **les deux dossiers** `OLD.applicationId` et `NEW.applicationId`, dans l'ordre lexicographique croissant des identifiants, puis exécuter le comptage sur chacun. Cette variante n'est pas retenue.

**Si l'un des deux triggers n'est pas retenu, la garantie n'est plus SQL** : elle repose alors **obligatoirement** sur la transaction métier de §5.1, qui verrouille le dossier (`FOR UPDATE`), vérifie le formulaire principal, insère les réponses et exécute `COUNT(*) = 1` avant `COMMIT`. Un comptage sans verrou préalable du parent est explicitement insuffisant.

**Tests PostgreSQL obligatoires (deux sessions concurrentes).**

| # | Scénario | Attendu |
|---:|---|---|
| 1 | `DRAFT` avec 0 réponse principale | Accepté |
| 2 | `SUBMITTED` avec 0 réponse principale, dans la même transaction | Rejet au `COMMIT` |
| 3 | Seconde réponse `isPrimary = true` sur le même dossier | Rejet par l'index partiel |
| 4 | `UPDATE` de `applicationId` d'une réponse | Rejet immédiat (immuable) |
| 5 | `DELETE` de la réponse principale d'un dossier `SUBMITTED` | Rejet au `COMMIT` |
| 6 | Deux sessions insèrent une réponse principale sur le même dossier | La seconde attend, puis échoue ; une seule survit |
| 7 | Transition `DRAFT → SUBMITTED` sans réponse principale | Rejet au `COMMIT` |
| 8 | Insertion directe d'un dossier `SUBMITTED` (reconstruction `STAFF`) avec sa réponse | Accepté si exactement une principale |
| 9 | Insertion du dossier et de la réponse dans l'ordre inverse | Accepté (triggers différés) |
| 10 | Deux dossiers distincts modifiés en parallèle | Aucun blocage croisé (verrous disjoints) |

**Trigger de mode `SINGLE` (ou contrôle service équivalent) :** avant insertion, lire `ProgramForm.collectionMode` ; si `SINGLE`, forcer `responseIndex = 0` et refuser toute seconde ligne. Si `REPEATABLE`, attribuer `responseIndex = COALESCE(MAX(responseIndex) + 1, 0)` sous verrou.

#### Représentation Prisma des relations composites

Prisma ne peut pas exprimer toutes les contraintes ci-dessus. Deux limites sont structurelles et doivent être assumées explicitement :

1. **Optionalité mixte interdite.** Une relation Prisma exige que tous ses champs scalaires soient soit tous requis, soit tous optionnels. La FK composite `(statusId, programId, status)` mélange un champ nullable (`statusId`) et deux champs requis. Elle ne peut donc **pas** être déclarée comme relation Prisma.
2. **Un champ scalaire ne peut servir qu'à une seule relation.** `programFormId` doit participer à deux FK SQL (`(programFormId, programId)` et `(programFormId, formId)`), mais Prisma n'autorise qu'une relation par jeu de champs. La seconde FK reste SQL brute.

Conséquence : ces deux contraintes sont créées dans le **fichier de migration SQL**, pas par le DSL Prisma. Prisma les voit comme des contraintes inconnues ; elles doivent être conservées telles quelles lors des migrations suivantes et vérifiées par `prisma db pull` + comparaison, jamais recréées par `migrate reset`.

```prisma
model ProgramApplication {
  id          String            @id @default(cuid())
  programId   String
  status      ApplicationStatus @default(DRAFT)
  statusId    String?           // libellé ; cohérence + appartenance au programme garanties par FK SQL (statusId, programId, status)
  responses   ProgramApplicationResponse[]
  statusLabel ProgramStatus?    @relation(fields: [statusId], references: [id])
  @@unique([id, programId])
  @@index([programId, status])
}

model ProgramForm {
  id          String   @id @default(cuid())
  programId   String
  formId      String
  responses   ProgramApplicationResponse[]
  @@unique([programId, formId])
  @@unique([id, programId])
  @@unique([id, formId]) // support de la FK SQL brute (programFormId, formId)
}

model ProgramApplicationResponse {
  id             String @id @default(cuid())
  applicationId  String
  programId      String
  programFormId  String
  formId         String
  formResponseId String @unique
  isPrimary      Boolean @default(false)
  responseIndex  Int @default(0)
  application    ProgramApplication @relation(fields: [applicationId, programId], references: [id, programId])
  programForm    ProgramForm        @relation(fields: [programFormId, programId], references: [id, programId])
  formResponse   FormResponse       @relation(fields: [formResponseId, formId], references: [id, formId])
  @@unique([applicationId, programFormId, responseIndex])
  @@index([applicationId, isPrimary])
  @@index([programFormId])
}
```

| Contrainte | Déclarée où | Justification |
|---|---|---|
| `(applicationId, programId) → ProgramApplication(id, programId)` | Prisma (`application`) | Champs tous requis |
| `(programFormId, programId) → ProgramForm(id, programId)` | Prisma (`programForm`) | Champs tous requis |
| `(formResponseId, formId) → FormResponse(id, formId)` | Prisma (`formResponse`) | Champs tous requis |
| `(programFormId, formId) → ProgramForm(id, formId)` | **SQL brute** | `programFormId` déjà utilisé par la relation Prisma |
| `(statusId, programId, status) → ProgramStatus(id, programId, applicationStatus)` | **SQL brute** | Optionalité mixte interdite en Prisma ; garantit aussi l'appartenance au programme |

**Comportement PostgreSQL de la FK `(statusId, programId, status)` :** avec le mode `MATCH SIMPLE` (défaut), la contrainte n'est pas vérifiée dès qu'une colonne référençante est `NULL`. `statusId = NULL` est donc accepté (le dossier s'affiche avec le libellé canonique), tandis qu'un `statusId` non nul est **obligatoirement** associé à un `ProgramStatus` du **même programme** dont `applicationStatus` est identique.

> Le modèle Prisma doit être validé par `prisma validate` et le SQL par `prisma migrate diff --from-empty --to-schema-datamodel` avant application. Les FK SQL brutes et les triggers seront relus manuellement puis rejoués à l'identique dans les migrations ultérieures.

### 3.14 Corrections révision 4 (C10–C14)

Cette section clôt la revue technique. Elle ne remplace pas §3.13 ; elle précise ce qui était ambigu et sépare strictement les garanties SQL des garanties applicatives.

#### Audit réel préalable (10/12/2026)

| Objet | Présence réelle dans `prisma/schema.prisma` | Conséquence |
|---|---|---|
| `EventInvitation` | **Existe** (ligne 608) avec `token String @unique @default(cuid())` en clair | **Hors périmètre : ne pas modifier.** Ce n'est pas l'un des quatre systèmes de jetons cibles. |
| `OrganizationInvitation` | **N'existe pas** | Sera créé directement avec `tokenHash` ; aucun jeton historique à migrer. |
| `ProgramInvitation` | **N'existe pas** | Sera créé directement avec `tokenHash` ; aucun jeton historique à migrer. |
| `CandidateEmailVerification` | **N'existe pas** | Sera créé directement avec `tokenHash` ; aucun jeton historique à migrer. |
| `ApplicationAccessToken` | **N'existe pas** | Sera créé directement avec `tokenHash` ; aucun jeton historique à migrer. |
| `VerificationToken` (NextAuth) | **Existe** avec `token @unique` en clair | Non réutilisé par le flux candidat ; sa migration éventuelle est hors périmètre. |
| `PasswordResetToken` | **Existe** avec `token @unique` stockant un hash bcrypt | Déjà haché ; route de reset défaillante préexistante, hors périmètre. |
| `FileAsset`, `ProgramDocument`, `ApplicationDocument` | **N'existent pas** | Créés avec la cardinalité 1:1 exclusive de §3.8. |
| `ProgramApplication` | **Existe** avec `formResponseId String @unique` **requis** et `statusId String?` | La migration doit rendre `formResponseId` nullable avant de le déprécier ; `status` n'existe pas encore comme colonne scalaire. |

**Conséquence pour C13 :** il n'existe **aucun** jeton en clair à convertir dans les quatre systèmes cibles, puisqu'ils n'existent pas encore. La stratégie « révoquer/renouveler » ne concerne que d'éventuels jetons historiques d'autres tables (`EventInvitation`, `VerificationToken`), qui restent **hors périmètre et intacts**. Il ne faut donc pas inventer une colonne `token` dans les nouveaux modèles ni prévoir une migration de secret inexistant.

#### C10 — Appartenance du statut au programme

- **Cible SQL :** FK `(statusId, programId, status) → ProgramStatus(id, programId, applicationStatus)` avec `UNIQUE (id, programId, applicationStatus)`.
- **Couverture :** cohérence identifiant/libellé **et** appartenance au même programme, en une seule contrainte.
- **Non couvert :** `statusId = NULL` (MATCH SIMPLE ignore la FK) ; c'est voulu.
- **Si la FK n'est pas appliquée :** vérification obligatoire dans `changeApplicationStatus` (`ProgramStatus.programId === application.programId`) — **garantie applicative**, jamais SQL.
- **Prisma :** relation non déclarable (optionalité mixte) ; la relation `statusLabel` simple reste utilisable pour les `include`, la FK composite est en SQL brut.

#### C11 — Réponse principale

| Affirmation | Statut réel |
|---|---|
| « Au plus une » | **SQL** : index unique partiel `isPrimary` |
| « Au moins une pour un dossier soumis » | **Applicatif par défaut** ; **SQL** seulement si les deux triggers différés sont installés |
| « Exactement une » | Invariant global ; vrai seulement si les deux chemins sont couverts |

Le trigger sur `ProgramApplicationResponse` seul est **insuffisant** : il ne voit pas une transition de statut sans écriture de réponse. Le document fournit désormais les deux triggers (réponses + dossier), tous deux `DEFERRABLE INITIALLY DEFERRED`. Si un seul est retenu, la garantie redevient applicative et la transaction de §5.1 est obligatoire.

#### C12 — Cardinalité et exclusivité des fichiers

- **1:1 stricte** entre `FileAsset` et son document porteur (`ProgramDocument` **xor** `ApplicationDocument`).
- **Pas de réutilisation** d'un `FileAsset` par plusieurs documents ; la déduplication de contenu est un sujet de stockage, pas de ligne partagée.
- **Interdiction simultanée** dans les deux tables.
- **Mécanisme :** `fileAssetId @unique` dans chaque table **plus** triggers différés inter-tables. Deux `UNIQUE` indépendants ne garantissent **pas** l'exclusivité ; le document ne le prétend plus.
- **Alternative non retenue :** table d'attachement unique polymorphe. Elle garantirait l'exclusivité par un seul `UNIQUE`, mais ajoute une table et un discriminateur. Question maintenue en O19.

#### C13 — Jetons

| Système | État | Stockage cible |
|---|---|---|
| `OrganizationInvitation` | À créer | `tokenHash @unique` + `tokenPrefix`, `expiresAt`, `usedAt`, `revokedAt`, `attempts` |
| `ProgramInvitation` | À créer | idem |
| `CandidateEmailVerification` | À créer | idem, à usage unique |
| `ApplicationAccessToken` | À créer | `tokenHash @unique`, expiration, `maxUses`, révocation, rotation |
| `EventInvitation` | **Existe, intact** | `token` en clair conservé, **jamais validé par le code** (C18) ; aucune modification dans cette mission |

Règles maintenues : génération `crypto.randomBytes(32)` base64url, HMAC-SHA-256 côté serveur, comparaison à temps constant, aucun jeton brut dans les logs, aucune recopie d'un ancien jeton en clair dans `tokenHash`. Pour les nouveaux modèles, il n'y a rien à migrer ; pour les tables historiques hors périmètre, toute conversion future exigerait une révocation/renouvellement, jamais une copie.

#### C14 — Sémantique du propriétaire

La règle unique est en §4.6. Résumé : le propriétaire (`Program.userId`) a accès à **toutes** les ressources du programme **sans scope** ; il n'est **pas** soumis aux `deniedPermissions` de membre (sinon verrouillage de son propre programme) ; les restrictions système restent prioritaires (compte désactivé, module désactivé, programme archivé en lecture seule, obligation légale). Les grants et les rôles exigent un scope actif pour toute ressource scopée. Un membre inactif, suspendu, retiré ou expiré n'a aucune permission. OWNER est un rôle de membre qui **ne modifie jamais** `Program.userId`.

#### Ce qui est SQL, ce qui est applicatif (révision 4)

| Invariant | Niveau |
|---|---|
| Appartenance du statut au même programme (statusId non nul) | **SQL** (FK 3 colonnes) |
| Au plus une réponse principale | **SQL** (index partiel) |
| Exactement une réponse principale sur tous les chemins | **SQL** si les 2 triggers sont installés, sinon **applicatif** |
| Exclusivité d'un `FileAsset` entre les deux tables | **SQL** (triggers différés) |
| Pas de réutilisation d'un `FileAsset` | **SQL** (`fileAssetId @unique` dans chaque table) |
| Propriétaire non bloqué par un deny de membre | **Applicatif** (§4.6) |
| Scope obligatoire pour grants/rôles | **Applicatif** (résolveur unique) |
| Modules désactivés / membres inactifs | **Applicatif** |
| Absence de fusion automatique | **Applicatif** + configuration OAuth |

### 3.15 Corrections révision 5 (C15–C19)

Cette section clôt les points laissés ouverts par la revue précédente. Elle ne réintroduit pas de nouveaux modèles : elle précise le backfill, la concurrence, l'exclusivité des fichiers, l'audit des invitations et la centralisation des permissions.

#### C15 — Backfill `ProgramForm.isPrimary`

- Ordre imposé : **A.2** (colonne, `@default(false)`) → **B.1** (backfill) → **A.3** (index partiel).
- Précontrôle bloquant : pour chaque `Program.formId` non nul, il doit exister **exactement une** ligne `ProgramForm(programId, formId)`. Absence, ambiguïté ou doublon → exception, migration annulée, résolution manuelle.
- Backfill idempotent : le couple référencé passe à `true`, les autres lignes du même programme à `false`, filtré par `IS DISTINCT FROM`.
- Postcontrôle bloquant : exactement un `isPrimary = true` par programme avec `formId`.
- Programmes sans `formId` : aucun principal déduit ; signalés pour désignation explicite. Aucune création de formulaire, aucun choix arbitraire.
- Rejeu : zéro ligne modifiée, contrôles rejoués à l'identique.

#### C16 — Cohérence et concurrence de la réponse principale

- `ProgramApplicationResponse.applicationId` est **immuable** : tout `UPDATE` qui le change est rejeté. Le cas « deux dossiers concernés » disparaît.
- Le dossier parent est verrouillé (`FOR UPDATE`) **avant** le comptage. Le `COUNT(*)` seul n'est jamais présenté comme une garantie.
- Déclencheurs différés sur les réponses (`INSERT/UPDATE/DELETE`) et sur le dossier (`INSERT/UPDATE OF status`) ; contrôle final au `COMMIT`.
- Verrous déterministes, `READ COMMITTED`, reprise sur `40P01`/`40001`.
- Dix tests PostgreSQL concurrents listés en §3.13.

#### C17 — Exclusivité de propriété des fichiers

- Verrou `pg_advisory_xact_lock(hashtextextended(fileAssetId))` + `SELECT … FOR UPDATE` sur `FileAsset`, dans l'ordre trié des identifiants (OLD et NEW pour un `UPDATE OF fileAssetId`).
- Le verrou couvre l'absence de ligne et sérialise les deux tables ; la vérification `EXISTS` voit ensuite les écritures validées.
- Catégorie métier contrôlée selon la table porteuse (`ProgramDocument` vs `ApplicationDocument`).
- FK composites de portée : `(fileAssetId, programId)` et `(fileAssetId, applicationId)` vers `FileAsset`, plus `FileAsset(applicationId, programId) → ProgramApplication(id, programId)`.
- `CHECK FileAsset_scope_coherent` : `programId`/`applicationId` obligatoires selon la catégorie, ce qui empêche le contournement `MATCH SIMPLE`.
- **Exclusivité ≠ obligation** : un asset peut exister sans propriétaire pendant l'upload, la quarantaine et l'analyse ; l'obligation naît au rattachement ; les orphelins sont purgés après `purgeAfter`.
- Dix tests concurrents listés en §3.8.

#### C18 — `EventInvitation.token`

- Jeton **jamais validé** par le code (acceptation par `id`, liste par `eventId`, suppression par `id`/`email`).
- Aucune expiration, aucune révocation autre que la suppression de ligne, usage unique non atomique, jeton exposé par `GET /api/events/[id]/admins`.
- Risque **Moyen** aujourd'hui, **Élevé** si un chemin de validation apparaît. Modèle inchangé ; quatre nouveaux systèmes en `tokenHash` dès leur création.

#### C19 — Permissions centralisées

- Un seul résolveur `resolveProgramAccess` ; ordre à 12 niveaux incluant compte, module, gel légal/audit, archivage, propriétaire, membre actif, deny, grant, rôle, scope.
- Propriétaire : accès total sans scope, non bloqué par un deny de membre, mais soumis aux restrictions système.
- Scopes obligatoires pour les permissions scopées ; scope absent/révoqué = aucun droit ; ressource d'un autre programme = 404.
- Centralisation **à implémenter** : le code actuel (façade `access.ts`, 21 actions propriétaire-only) ne la contient pas encore.

#### Décisions O14 et O19

| Question | Décision retenue | Validation restante |
|---|---|---|
| **O14** — garantie « exactement une » réponse principale | **Deux triggers différés** (réponses + dossier) + `applicationId` immuable + verrou parent. Garantie SQL complète si les deux triggers sont installés ; sinon garantie applicative par transaction verrouillée. | Exécuter les 10 tests concurrents de §3.13 sur une base PostgreSQL temporaire, avant application. |
| **O19** — exclusivité de propriété des fichiers | **Verrou + triggers inter-tables** (pas de table polymorphe). Exclusivité SQL ; obligation de rattachement applicative au `COMMIT`. La table d'attachement unique reste une alternative non retenue. | Exécuter les 10 tests concurrents de §3.8 sur une base temporaire. |

Une migration de test sur base PostgreSQL temporaire suffit à trancher ; aucun de ces deux points ne bloque la préparation du schéma.

#### Ce qui est SQL, ce qui est applicatif (révision 5)

| Invariant | Niveau |
|---|---|
| Appartenance du statut au même programme (`statusId` non nul) | **SQL** (FK 3 colonnes) |
| Au plus une réponse principale | **SQL** (index partiel) |
| `applicationId` d'une réponse immuable | **SQL** (trigger) |
| Exactement une réponse principale sur tous les chemins | **SQL** si les 2 triggers sont installés, sinon **applicatif** (transaction verrouillée) |
| Sérialisation des écrivains concurrents sur un dossier | **SQL** (`FOR UPDATE` dans le trigger) + verrou service |
| Exclusivité d'un `FileAsset` entre les deux tables | **SQL** (advisory lock + `FOR UPDATE` + triggers différés) |
| Pas de réutilisation d'un `FileAsset` | **SQL** (`fileAssetId @unique` par table + trigger inter-tables) |
| Appartenance du fichier au programme/dossier | **SQL** (FK composites + `CHECK`) |
| Asset orphelin temporaire autorisé, purge après `purgeAfter` | **Applicatif** (job) |
| Propriétaire non bloqué par un deny de membre | **Applicatif** (§4.6) |
| Scope obligatoire pour grants/rôles | **Applicatif** (résolveur unique) |
| Modules désactivés / membres inactifs / gel / archivage | **Applicatif** |
| Absence de fusion automatique | **Applicatif** + configuration OAuth |

---

## 4. Rôles et permissions

### 4.1 Catalogue des permissions techniques

| Code | Capacité |
|---|---|
| `program.view` | Voir le programme, sa configuration publique et ses modules |
| `program.edit` | Modifier la configuration, les paramètres et les modules |
| `program.team.manage` | Inviter, modifier, suspendre et révoquer des membres |
| `program.stages.manage` | Créer/modifier étapes, activités, intervenants et calendrier |
| `application.view.all` | Voir toutes les candidatures du programme |
| `application.view.assigned` | Voir uniquement les candidatures scopées |
| `application.view.contact` | Voir les coordonnées, sans le contenu du dossier |
| `application.manage` | Changer un statut, ajouter une note, demander une correction |
| `application.verify` | Vérifier l'éligibilité et la complétude |
| `application.documents.view` | Consulter les pièces d'un dossier |
| `application.documents.manage` | Valider, refuser ou demander la correction d'une pièce |
| `document.manage` | Gérer les documents descendants de l'organisation |
| `deliverable.manage` | Créer et paramétrer les demandes de livrables |
| `deliverable.review` | Examiner et statuer sur un livrable |
| `evaluation.submit` | Créer et soumettre une évaluation |
| `evaluation.view.all` | Voir les évaluations des autres membres |
| `decision.manage` | Enregistrer une décision de sélection |
| `communication.send` | Envoyer annonces et messages |
| `communication.templates` | Gérer les modèles de communication |
| `report.view` | Consulter les rapports et exports |
| `audit.view` | Consulter le journal d'audit |
| `program.close` | Clôturer le programme |
| `program.archive` | Archiver le programme |
| `program.delete` | Supprimer définitivement (propriétaire uniquement) |

### 4.2 Matrice rôles × domaines

Légende : ✓ accordé par défaut · ◐ accordé sous condition/scope · — refusé · ◆ propriétaire uniquement.

| Rôle | Consultation | Config. | Étapes/activités | Candidatures | Dossiers/docs | Évaluation | Décisions | Communication | Collaborateurs | Rapports | Clôture |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **OWNER** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **ADMIN** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **COORDINATOR** | ✓ | ◐ | ✓ | ✓ | ✓ | — | ◐ | ✓ | — | ✓ | — |
| **APPLICATIONS_MANAGER** | ✓ | — | — | ✓ | ✓ | — | — | ◐ | — | ✓ | — |
| **COMMUNICATION_MANAGER** | ✓ | — | — | ◐ contacts | — | — | — | ✓ | — | ✓ | — |
| **REVIEWER** | ✓ | — | — | ✓ | ◐ lecture/vérif. | — | — | — | — | ◐ | — |
| **EVALUATOR** | ✓ | — | ◐ lecture | ◐ scopées | ◐ scopées | ✓ soumission | — | — | — | — | — |
| **JURY_MEMBER** | ✓ | — | ◐ lecture | ◐ scopées | ◐ scopées | ✓ + collective | — | — | — | — | — |
| **JURY_PRESIDENT** | ✓ | — | ◐ lecture | ◐ tour | ◐ tour | ✓ + toutes | ◐ jury | — | — | ◐ | — |
| **COACH** | ✓ | — | ◐ étapes suivies | ◐ scopées | ◐ scopées | — | — | ◐ cohorte | — | — | — |
| **TRAINER** | ✓ | — | ◐ ses activités | ◐ cohorte | ◐ cohorte | — | — | ◐ cohorte | — | — | — |
| **LOGISTICS_MANAGER** | ✓ | — | ✓ | ◐ contacts | ◐ logistique | — | — | ◐ logistique | — | ◐ | — |
| **OBSERVER** | ✓ | — | — | — | — | — | — | — | — | ✓ agrégé | — |

**Règles de lecture de la matrice :**

- Les rôles listés sont des `ProgramMemberRole`. **`ADMIN` désigne ici un administrateur de programme**, pas un `OrganizationRole.ADMIN` ; ce dernier n'obtient aucun droit de programme implicite (§4.3.7).
- Un évaluateur ne peut jamais modifier la configuration, les statuts, les documents d'organisation, les décisions finales ni l'équipe.
- Un membre du jury ne devient pas administrateur : `JURY_PRESIDENT` obtient `evaluation.view.all` et `decision.manage` dans le périmètre de son tour, pas `program.edit`.
- `COMMUNICATION_MANAGER` ne voit que les coordonnées nécessaires au ciblage (`application.view.contact`) ; il ne voit pas les réponses, notes ou pièces.
- `REVIEWER` vérifie l'éligibilité et la complétude ; il ne note pas et ne décide pas.
- `OBSERVER` ne voit que des agrégats ; aucun dossier nominatif par défaut.
- `ADMIN` ne peut ni supprimer le programme, ni transférer la propriété, ni retirer le dernier propriétaire.

### 4.3 Règles d'accès aux ressources individuelles

1. **Scope obligatoire.** Pour les rôles `EVALUATOR`, `JURY_MEMBER`, `JURY_PRESIDENT`, `COACH`, `TRAINER`, les listes et les détails sont filtrés par `ProgramMemberScope`. Un scope absent signifie « aucune ressource », pas « toutes les ressources ».
2. **Candidature.** `application.view.all` autorise toutes les candidatures du programme. `application.view.assigned` exige un scope `APPLICATION` ou un scope `EVALUATION_ROUND`/`STAGE`/`TEAM` dont les candidatures sont dérivées. Le serveur résout le scope, pas le client.
3. **Documents.** Un membre ne peut lire une pièce que si `application.documents.view` et le scope de la candidature sont satisfaits. `COMMUNICATION_MANAGER` n'a pas cette permission.
4. **Évaluation aveugle.** Si `ProgramConfiguration.blindEvaluationMode = PER_PROGRAM` **ou** si le tour courant a `SelectionRound.blind = true` (le tour l'emporte, cf. O5), le DTO serveur retire l'identité (`Candidate`, `User`, e-mail, pièces d'identité) avant de renvoyer le dossier à l'évaluateur, même si `application.view.assigned` est accordé. Les documents joints sont filtrés ou masqués selon la même règle.
5. **Décisions.** `decision.manage` permet d'enregistrer une décision de jury. La publication finale (`isFinal = true`) exige en plus `program.edit` ou `program.close`. Un président de jury peut proposer, pas publier seul.
6. **Équipe.** `program.team.manage` permet d'inviter. Un `ADMIN` ne peut pas accorder un rôle supérieur au sien ; seul le propriétaire peut nommer un `ADMIN` ou transférer la propriété. Personne ne peut retirer le dernier `OWNER`.
7. **Organisation. [VALIDÉ]** Être `OWNER`/`ADMIN` d'une organisation **ne donne aucun droit automatique** sur ses programmes. L'accès exige l'une des sources explicites : `Program.userId` (propriétaire), `ProgramMember` actif, ou une délégation spécifique créée par le propriétaire et auditée. Un administrateur d'organisation peut gérer les membres et paramètres de l'organisation, pas les dossiers, évaluations ou décisions d'un programme sans délégation. Toute délégation exceptionnelle est explicite, limitée dans le temps si possible, et tracée dans `AuditLog`.
8. **Candidat.** L'accès est limité à ses propres candidatures (`candidateId` ou `userId`), via session ou `ApplicationAccessToken` signé, expirant et révocable. Un candidat ne voit jamais les évaluations, notes internes ou autres dossiers.
9. **Refus par défaut.** Toute permission non accordée est refusée. Aucune page, action ou route ne doit se contenter de masquer un bouton.
10. **Journalisation.** Toute action sensible (changement de statut, décision, invitation, révocation, téléchargement de document, export) écrit un `AuditLog`.

### 4.4 Évolution de `lib/programs/access.ts`

Le fichier actuel reste une façade de compatibilité. La cible :

```ts
// lib/programs/permissions.ts — pur, sans base
export type ProgramPermission =
  | "program.view" | "program.edit" | "program.team.manage"
  | "program.stages.manage" | "application.view.all"
  | "application.view.assigned" | "application.view.contact"
  | "application.manage" | "application.verify"
  | "application.documents.view" | "application.documents.manage"
  | "document.manage" | "deliverable.manage" | "deliverable.review"
  | "evaluation.submit" | "evaluation.view.all" | "decision.manage"
  | "communication.send" | "communication.templates"
  | "report.view" | "audit.view" | "program.close"
  | "program.archive" | "program.delete";

export const PROGRAM_ROLE_PERMISSIONS: Record<ProgramMemberRole, ProgramPermission[]>;
export function permissionsFor(roles: ProgramMemberRole[]): Set<ProgramPermission>;
```

```ts
// lib/programs/authorization.ts — accès base
export async function getProgramAccess(programId: string, userId: string): Promise<{
  program: Program;
  roles: ProgramMemberRole[];
  permissions: Set<ProgramPermission>;
  scopes: ProgramMemberScope[];
  isLegacyOwner: boolean;
  can: (permission: ProgramPermission) => boolean;
} | null>;

export async function requireProgramPermission(
  programId: string,
  userId: string,
  permission: ProgramPermission,
): Promise<ProgramAccess>;

export async function assertApplicationAccess(
  programId: string,
  applicationId: string,
  userId: string,
  permission: ProgramPermission,
): Promise<ApplicationAccess>;
```

Règles de résolution :

1. `program.userId === userId` → propriétaire, toutes permissions, sans scope, mais **soumis aux restrictions système** (compte, module, archivage, gel).
2. Sinon, lignes `ProgramMember` actives et non expirées → union des permissions des rôles. **Le rôle d'organisation `OWNER`/`ADMIN` n'ajoute aucune permission de programme par lui-même.**
3. Appliquer `permissions` (grants) et `deniedPermissions` (denies) ; pour un membre, un deny explicite gagne toujours. Le propriétaire n'est pas concerné par un deny de membre (voir §4.6).
4. Charger les scopes ; pour `application.view.assigned`, vérifier le scope de la candidature.
5. `canUseLegacyModules()` est conservé temporairement, marqué `@deprecated`, jusqu'à la migration des pages historiques.

Les Server Actions et routes API appellent `requireProgramPermission` — qui délègue au résolveur unique `resolveProgramAccess` (§4.6) — **avant** toute lecture sensible ou écriture. Aucune action ne doit accepter un rôle ou un `programId` non revérifié côté serveur. **Cette centralisation est la cible de la Phase 2.3 : elle n'est pas encore implémentée** ; le code actuel filtre directement sur `program.userId`.

### 4.5 Cycle de vie des scopes et prévention de l'élévation de privilèges

#### Attribution

- Un scope est créé par un membre disposant de `program.team.manage` **ou** par le propriétaire, jamais par l'intéressé lui-même.
- Il cible une ressource précise (`STAGE`, `ACTIVITY`, `APPLICATION`, `EVALUATION_ROUND`, `TEAM`) ou `resourceId = "*"` pour « toutes les ressources de ce type ». `"*"` n'est accordé qu'à un rôle de confiance et reste audité.
- L'attribution vérifie que la ressource appartient bien au `programId` du membre : un scope ne peut pas pointer vers un dossier ou un tour d'un autre programme.
- L'attribution est atomique avec la création/modification du `ProgramMember` et écrit un `AuditLog` (`scope.granted`).

#### Modification

- Toute modification passe par la même autorisation que l'attribution ; un membre ne peut pas élargir son propre scope.
- La modification est enregistrée avec l'état avant/après (`AuditLog.before/after`).
- Les scopes arrivés à expiration (`ProgramMember.expiresAt`) sont ignorés à la résolution, même si la ligne existe encore.

#### Révocation

- La révocation retire le `ProgramMemberScope` (ou le passe à un état inactif) et invalide immédiatement les caches de permission.
- Elle est immédiate pour les nouvelles requêtes ; aucune session ne conserve un scope en mémoire au-delà de la requête.
- La révocation écrit `scope.revoked` avec l'acteur et le motif.

#### Départ d'un collaborateur

- La sortie d'un membre (démission, fin de mission, retrait) passe par `ProgramMember.status = REMOVED` et la suppression/révocation de ses scopes.
- Les données produites (revues, notes, décisions) restent attribuées à la personne ; elles ne sont ni réassignées ni supprimées silencieusement.
- Un contrôle périodique détecte les `ProgramMember` actifs dont le `User` est désactivé et les signale.
- Les invitations en attente de la personne sont révoquées (`ProgramInvitation.status = REVOKED`).

#### Contrôle dans les Server Actions et routes API

- Un **unique** helper `requireProgramPermission(programId, userId, permission)` s'appuie sur le résolveur unique `resolveProgramAccess` (§4.6), qui traite rôle, scopes, grants et denies dans l'ordre défini. Aucun autre chemin ne réimplémente cet ordre.
- Pour une ressource individuelle, `assertApplicationAccess(...)` vérifie en plus l'appartenance au scope et au programme ; un identifiant d'un autre programme renvoie 404, pas 403.
- Les listes sont filtrées **en base** par les scopes ; le serveur ne renvoie jamais un ensemble puis ne filtre que l'affichage.
- Les routes de téléchargement, export et décision appliquent le même helper que les Server Actions.

#### Audit

- Actions auditées : attribution, modification, révocation de scope, invitation, acceptation, retrait, changement de rôle, délégation exceptionnelle, téléchargement de pièce, export.
- `AuditLog` est append-only ; aucune action ne peut le modifier ou le supprimer.
- L'audit contient l'acteur réel (`actorUserId`), la cible (`entityType`, `entityId`), l'état avant/après et l'IP/user-agent lorsque disponible.

#### Prévention de l'élévation de privilèges

1. **Plafond de rôle.** Un membre ne peut attribuer qu'un rôle dont l'ensemble de permissions est inclus dans le sien ; seul le propriétaire peut nommer un `ADMIN` ou transférer la propriété.
2. **Interdiction d'auto-octroi.** Un utilisateur ne peut pas modifier ses propres rôles, scopes, grants ou denies.
3. **Délégation d'organisation contrôlée.** Un `OWNER`/`ADMIN` d'organisation ne peut pas s'octroyer un rôle de programme sans passer par la même validation et la même trace qu'un autre acteur.
4. **Dernier propriétaire.** Personne ne peut retirer le dernier propriétaire (`Program.userId`) ni le dernier membre `OWNER` d'un programme, ni le dernier `OWNER` d'une organisation.
5. **Cohérence programme/ressource.** Un scope ou une permission ne peut jamais référencer une ressource d'un autre programme ; le serveur revérifie `programId`.
6. **Deny prioritaire pour les membres.** Un `deniedPermission` explicite l'emporte sur tout grant ou rôle, y compris pour un administrateur **membre**. Il ne s'applique pas au propriétaire du programme, qui n'est arrêté que par les restrictions système (§4.6).
7. **Séparation des pouvoirs.** `decision.manage` ne suffit pas à publier une décision finale ; `evaluation.submit` ne donne pas `evaluation.view.all` ; `application.view.contact` ne donne pas accès au contenu du dossier.
8. **Tests.** Chaque rôle et chaque combinaison critique (scope absent, scope d'un autre programme, deny, expiration, dernier owner) fait l'objet d'un test d'autorisation automatisé avant mise en production.

### 4.6 Résolution centralisée des permissions [C19 — DÉCISION]

**Une seule règle, un seul point d'entrée.** Toute décision d'autorisation de programme — lecture, écriture, téléchargement, export, décision, invitation, audit — est rendue par `resolveProgramAccess`, exposé par `requireProgramPermission` et `assertApplicationAccess`. Aucune Server Action, aucune route API privée, aucun composant serveur ne réimplémente localement un ordre de priorité, ne teste un rôle « en passant », ni ne déduit une permission d'une relation Prisma.

**Cette centralisation n'existe pas encore dans le code.** L'état réel est : `lib/programs/access.ts` est une façade `OWNER`/`MANAGER`/`EVALUATOR`, et les 21 Server Actions de `app/programs/actions.ts` filtrent directement sur `program.userId`. La règle ci-dessous est **la cible à implémenter en Phase 2.3** ; elle ne doit pas être présentée comme déjà en place.

```ts
// lib/programs/authorization.ts — signature cible, non encore implémentée
type Decision = { allowed: true } | { allowed: false; reason: DenyReason; status: 401 | 403 | 404 };

function resolveProgramAccess(
  ctx: ProgramAccessContext,   // user, program, member?, scopes, roles, flags système
  permission: ProgramPermission,
  resource?: ResourceRef,      // { type, id } pour les permissions scopées
): Decision;
```

**Ordre unique et déterministe.** Le premier niveau qui tranche gagne ; le doute profite au refus.

```
 1. Non authentifié                                      → REFUS 401 (terminal)
 2. Compte utilisateur inactif, bloqué, désactivé        → REFUS 403 (terminal)
 3. Module du programme désactivé pour cette permission  → REFUS 403 (terminal)
 4. Gel légal / gel d'audit / obligation de conservation → REFUS 403 sur les opérations gelées
 5. Programme archivé et opération en écriture           → REFUS 403 (terminal)
 6. Propriétaire du programme (Program.userId)           → ACCORD total, sans scope
 7. Membre absent / inactif / suspendu / retiré / expiré → REFUS 403 (aucun droit de membre)
 8. deniedPermissions contient la permission             → REFUS 403 (terminal pour le membre)
 9. Permissions explicites du membre (grant)             → ACCORD, puis filtre de scope
10. Rôles ProgramMember actifs portent la permission      → ACCORD, puis filtre de scope
11. Rôle d'organisation (OrganizationRole)                → AUCUN EFFET
12. Défaut                                                → REFUS 403
```

**Traitement explicite de chaque cas exigé.**

| Cas | Règle | Niveau |
|---|---|---|
| **Module désactivé** | Une permission rattachée à un module désactivé (`APPLICATIONS`, `SELECTION`, `DOCUMENTS`, `COMMUNICATION`, `WORKFLOW`, `TEAM`, `AUDIT`) est refusée, même au propriétaire. Les permissions globales (`program.view`, `program.edit`) restent disponibles. | 3 — système |
| **Compte inactif ou bloqué** | Session absente, compte désactivé (**champ cible à créer : le schéma actuel n'a pas de `disabledAt`**) ou compte non vérifié lorsque requis : refus terminal avant toute lecture. Un jeton candidat ne contourne pas ce contrôle pour un compte lié. | 2 — système |
| **Programme archivé / lecture seule** | Lecture autorisée selon les permissions ; toute écriture (statut, décision, document, invitation, configuration) refusée. La réactivation est une opération propriétaire auditée. | 5 — système |
| **Restrictions de sécurité** | Les drapeaux système (compte, module, archivage, gel) sont évalués **avant** la propriété et ne peuvent être neutralisés par aucun rôle, grant, deny ou scope. | 1–5 |
| **Gel légal ou gel d'audit** | Des drapeaux cibles de gel (**à définir dans `ProgramConfiguration` ; non présents aujourd'hui**) bloquent les opérations destructives (suppression, purge, anonymisation, écrasement d'audit) et, si le gel le précise, toute écriture. Ils ne masquent pas les lectures nécessaires à l'audit et priment sur le propriétaire pour les opérations gelées. | 4 — système |
| **Propriétaire** | Accès complet à toutes les ressources du programme, **sans `ProgramMember` ni scope**. N'est **pas** bloqué par un deny de membre. Seules les restrictions système (1–5) s'appliquent. | 6 |
| **Membre actif** | `status = ACTIVE` **et** `expiresAt` nul ou futur. Un membre suspendu, retiré, expiré ou révoqué n'a aucun droit, même si son JSON contient encore des grants. | 7 |
| **Refus explicite** | `deniedPermissions` est terminal pour le membre et l'emporte sur tout grant ou rôle, y compris `ADMIN`. Il est ignoré pour le propriétaire. L'UI interdit de créer un deny sur la ligne du propriétaire. | 8 |
| **Autorisation explicite** | `permissions` (grant nominatif) accorde la permission, puis passe le filtre de scope si la permission est scopée. | 9 |
| **Rôle et périmètre** | Les rôles `ProgramMemberRole` actifs accordent l'union de leurs permissions, puis le même filtre de scope. Un rôle d'organisation n'ajoute rien. | 10–11 |

**Périmètres (scopes).**

- Le scope est **obligatoire** pour toute permission scopée : `application.view.assigned`, `application.documents.view`, `evaluation.submit`, `evaluation.view.all` en mode assigné, `decision.manage` sur un tour. Il est **inutile** pour les permissions globales (`program.view`, `program.edit`, `program.team.manage`, `audit.view`).
- **Un scope absent ne vaut jamais « toutes les ressources ».** Un scope `revokedAt` non nul ou expiré est traité comme absent, immédiatement et sans cache.
- Un scope ne peut référencer qu'une ressource du **même programme**. Un identifiant d'un autre programme produit un **404**, pas un 403, pour ne pas révéler son existence.
- Le filtre de scope s'applique **en base** (clause `WHERE`), pas après chargement, pour éviter les fuites par pagination ou agrégation.

**Centralisation et chemins alternatifs.**

1. **Un seul import autorisé** pour l'autorisation : `requireProgramPermission`, `assertApplicationAccess` ou `resolveProgramAccess`. Toute lecture directe de `programMember`, `programMemberScope` ou `program.userId` à des fins d'autorisation hors de `lib/programs/authorization.ts` est interdite.
2. **Server Actions et routes API privées** passent par ce mécanisme **avant** toute lecture sensible ou écriture. Le contrôle dans un composant, un layout, un middleware de rendu ou une Server Action « spéciale » ne remplace jamais le contrôle serveur de la ressource.
3. **Les routes publiques** (soumission de formulaire, téléchargement par jeton candidat) ont leur propre résolveur, mais il applique les mêmes invariants : ressource appartenant au programme attendu, jeton valide, statut compatible, aucun accès croisé.
4. **Aucun « bypass propriétaire » local.** `if (program.userId === userId)` recopié dans une action est un chemin alternatif interdit : il contourne les restrictions système et l'audit.
5. **Défense en profondeur.** Les contraintes SQL (FK composites, index partiels, triggers) protègent l'intégrité des données ; elles ne remplacent jamais l'autorisation applicative, et réciproquement.
6. **Invalidation.** Toute modification de rôle, grant, deny, scope, statut de membre ou archivage invalide le cache d'autorisation ; une révocation est effective à la requête suivante.
7. **Tests obligatoires.** Chaque niveau de la règle fait l'objet d'un test : compte inactif, module désactivé, programme archivé, gel légal, propriétaire avec deny de membre, membre expiré, deny vs grant, scope absent, scope révoqué, scope d'un autre programme (404), rôle d'organisation sans effet, dernier propriétaire.

```ts
// Pseudo-code normatif — l'implémentation réelle doit rester équivalente
function resolveProgramAccess(ctx, permission, resource) {
  if (!ctx.authenticated) return deny(401, "UNAUTHENTICATED");
  if (!ctx.userActive) return deny(403, "USER_INACTIVE");
  if (isModuleDisabled(ctx.program, permission)) return deny(403, "MODULE_DISABLED");
  if (isFrozen(ctx.program, permission, resource)) return deny(403, "LEGAL_OR_AUDIT_HOLD");
  if (ctx.program.archivedAt && isWrite(permission)) return deny(403, "PROGRAM_ARCHIVED");

  if (ctx.program.userId === ctx.userId) return allow();          // propriétaire : sans scope

  if (!ctx.memberActive) return deny(403, "MEMBER_INACTIVE");      // statut + expiresAt
  if (ctx.member.deniedPermissions.includes(permission)) return deny(403, "EXPLICIT_DENY");

  const granted = ctx.member.permissions.includes(permission)
    || ctx.roles.some((role) => ROLE_PERMISSIONS[role].has(permission));
  if (!granted) return deny(403, "NO_PERMISSION");
  if (isScoped(permission) && !hasActiveScope(ctx.scopes, resource)) {
    return deny(resource?.foreignProgram ? 404 : 403, "OUT_OF_SCOPE");
  }
  return allow();
}
```

**Décisions vérifiées :**

| Cas | Décision | Mécanisme |
|---|---|---|
| Un `ADMIN` de programme devient-il propriétaire ? | **Non.** | La propriété est `Program.userId`, transférée uniquement par le propriétaire courant, explicitement et avec audit. Aucun rôle ne l'implique. |
| Un admin d'organisation accède-t-il aux dossiers ? | **Non, sans délégation.** | §2.1.2, §4.3.7 ; aucune permission déduite de `OrganizationRole`. |
| Un évaluateur voit-il hors scope ? | **Non.** | `application.view.assigned` + scope ; filtre en base. |
| Un membre peut-il s'accorder des permissions ? | **Non.** | Auto-modification de `ProgramMember`, scopes, grants et denies interdite ; plafond de rôle. |
| Peut-on retirer le dernier propriétaire ? | **Non.** | Contrôle transactionnel avant suppression/désactivation ; audit. |
| Un scope expiré/révoqué agit-il encore ? | **Non.** | Vérification à chaque requête ; cache invalidé. |
| Qui vérifie ? | **Le serveur, avant toute lecture/écriture sensible.** | `resolveProgramAccess` dans les Server Actions **et** les routes privées. |
| Un deny peut-il être annulé par un grant ou un rôle ? | **Non, pour un membre.** | `deniedPermissions` terminal. |
| Un deny peut-il bloquer le propriétaire ? | **Non.** | Propriétaire évalué avant les denies ; seules les restrictions système s'appliquent. |
| Un membre suspendu conserve-t-il ses grants ? | **Non.** | Statut `ACTIVE` et `expiresAt` vérifiés avant grants/denies. |
| Le propriétaire contourne-t-il un gel légal ? | **Non.** | Le gel (niveau 4) est évalué avant la propriété. |

**Points d'application obligatoires :** listes et détails de dossiers, téléchargement de pièce, export, décision, changement de statut, invitation, modification de scope, consultation d'audit, envoi de communication. Un contrôle uniquement côté UI est interdit.

---

## 5. Flux de données essentiels

### 5.1 Soumission publique d'une candidature

**Point d'entrée cible :** `POST /api/programs/[programId]/apply` ou `POST /api/forms/[formId]/responses` lorsque le formulaire est rattaché à un programme via `ProgramForm`.

**Séquence transactionnelle :**

1. **Résoudre le programme.** À partir de `programId` ou du `formId` via `ProgramForm`. Refuser si le formulaire n'est pas rattaché, si le module `APPLICATIONS` est désactivé, ou si le formulaire n'est pas `isPrimary`/`purpose = APPLICATION`.
2. **Vérifier l'ouverture.** `publishedAt`, `opensAt`, `closesAt`, `status = published`, `maxResponses`, `maxApplicationsPerCandidate`. Refuser les soumissions hors fenêtre.
3. **Identifier le candidat. [VALIDÉ]**
   - **Utilisateur connecté** → `User` + `Candidate.userId`. L'e-mail n'est réputé vérifié que si `User.emailVerified != null` (ou si une `CandidateEmailVerification` valide existe). Le simple fait que `User.email` soit renseigné ne suffit pas — le provider Credentials actuel ne le vérifie pas.
   - **Sinon, candidat anonyme** → e-mail normalisé extrait de `respondentEmail` ou du champ e-mail du formulaire, puis **vérification de l'e-mail** (`CandidateEmailVerification`) si `requireVerifiedEmailForAnonymous = true`. Sans vérification, la soumission est refusée ou reste bloquée en brouillon selon la configuration.
   - Si `requireCandidateAccount = true` et pas de session → refus avec redirection vers l'inscription.
   - Recherche/upsert `Candidate` par `userId`, puis par `emailNormalized` **vérifié**. Un candidat vérifié existant est réutilisé (identité réutilisable entre programmes).
   - Aucune fusion automatique de `User` ou `Candidate` sur la seule base d'un e-mail ; une réclamation passe par `CandidateClaim`.
4. **Valider les réponses.** Réutiliser la validation existante (`evaluateFieldLogic`, champs requis, taille). Refuser un `respondentToken` invalide.
5. **Écrire la réponse.** `FormResponse` avec `completedAt`, `respondentToken`, `answers`. Si un brouillon existe pour le même token, le compléter ; sinon créer. Unicité `(formId, respondentToken)` conservée.
6. **Créer le dossier.** `ProgramApplication` en `DRAFT` pendant la transaction, puis `SUBMITTED` seulement après validation complète, `reference` générée atomiquement via `ProgramSequence`, `candidateId`, `userId?`, `identitySnapshot`, `dataSnapshot`, `submittedAt`. La référence est unique globalement. `formResponseId` reste `null` (colonne dépréciée).
7. **Lier les réponses et garantir l'unicité principale.** Dans la même transaction :
   - charger le `ProgramForm` avec `isPrimary = true` ; refuser s'il n'en existe pas exactement un ;
   - vérifier que la `FormResponse` principale a bien `formId = ProgramForm.formId` ;
   - insérer `ProgramApplicationResponse` avec `isPrimary = true`, `programId = application.programId`, `formId = programForm.formId`, `responseIndex = 0` ;
   - insérer les réponses secondaires `SINGLE` (`responseIndex = 0`) et `REPEATABLE` (`responseIndex` croissant) ;
   - verrouiller le dossier (`SELECT … FOR UPDATE`) **avant** toute écriture de réponse ou de statut ; c'est le verrou qui sérialise les écrivains concurrents, pas le comptage ;
   - exécuter `SELECT COUNT(*) FROM ProgramApplicationResponse WHERE applicationId = ? AND isPrimary = true` et exiger `= 1` avant `COMMIT` ; ce comptage est une **garantie applicative** sauf si les deux triggers différés de §3.13 sont installés ;
   - les FK composites `(applicationId, programId)`, `(programFormId, programId)`, `(programFormId, formId)` et `(formResponseId, formId)` rejettent toute réponse d'un autre programme ou d'un autre formulaire.
8. **Créer l'événement.** `ProgramApplicationEvent` de type `SUBMITTED`, avec `actorType = CANDIDATE` ou `USER`.
9. **Créer l'audit.** `AuditLog` avec `action = "application.submitted"`, `entityType = "ProgramApplication"`, `entityId`, métadonnées (programme, formulaire, IP, user-agent).
10. **Notifier.** Accusé de réception (e-mail et/ou in-app) via `ProgramMessage` + `CommunicationTemplate` ; créer un `ApplicationAccessToken` si le candidat n'a pas de compte.
11. **Répondre.** `{ applicationId, reference, accessToken? }` — jamais l'objet Prisma complet.

**Idempotence :** contrainte `ProgramApplicationResponse.formResponseId @unique` (une réponse = un dossier), `@@unique([applicationId, programFormId, responseIndex])` (un slot par formulaire) et vérification `(respondentToken, formId)`. Une seconde soumission du même token met à jour la réponse et le dossier existant si `allowEditAfterSubmit`, sinon renvoie la référence existante sans doublon. L'index partiel `isPrimary` empêche une seconde réponse principale ; le verrou du dossier et le comptage transactionnel garantissent qu'il en existe exactement une pour un dossier `SUBMITTED` (garantie applicative, ou SQL si les deux triggers différés de §3.13 sont installés).

**Cas des réponses existantes :** une réponse déjà liée à un dossier ne peut pas être rattachée à un second dossier. La réutilisation passe par `Candidate` (identité) ou par copie explicite (`FormResponse.copiedFromId`) qui crée une **nouvelle** réponse indépendante, puis une nouvelle `ProgramApplicationResponse`.

### 5.2 Brouillon, modification, retrait

- **Brouillon :** `FormResponse.completedAt = null` et `_resumeStep` existants. Si le candidat est identifié et que `allowDrafts`, créer un `ProgramApplication` en `DRAFT` au premier enregistrement explicite, avec `submittedAt = null`. Sinon, le brouillon reste une réponse non liée.
- **Soumission :** transition `DRAFT → SUBMITTED`, `submittedAt`, événement `SUBMITTED`.
- **Modification :** autorisée si `allowEditAfterSubmit` et `now <= editWindowEndsAt`. La même `FormResponse` et le même `ProgramApplicationResponse` sont mis à jour ; chaque modification crée un `ProgramApplicationRevision` (version + snapshot) et un événement `UPDATED`.
- **Nouvelle version :** un instantané supplémentaire du dossier ou d'une réponse, conservé pour audit. Elle ne crée pas de nouvelle réponse : soit une ligne `ProgramApplicationRevision`, soit un `ApplicationDocument` avec `supersedesId` pour un fichier.
- **Nouvelle soumission indépendante :** un second dossier dans le même programme, avec une nouvelle `reference` et ses propres réponses. Autorisée seulement si `maxApplicationsPerCandidate > 1` ; elle n'hérite pas des réponses du premier dossier (copie explicite uniquement).
- **Collecte répétable :** plusieurs réponses au même `ProgramForm` `REPEATABLE` dans un même dossier, distinguées par `responseIndex`. Chaque réponse a sa propre `FormResponse` ; la modification d'une réponse ne touche pas aux autres slots.
- **Retrait :** transition `→ WITHDRAWN`, `withdrawnAt`, événement `WITHDRAWN`, audit. Les documents et évaluations existants sont conservés.
- **Rejet / sélection / archivage :** décisions et transitions tracées ; jamais de suppression physique.
- **Reprise sans compte : [VALIDÉ]** `ApplicationAccessToken` (hash non réversible en base, expiration, révocation, usage borné) envoyé par e-mail après vérification de l'adresse. Le jeton ne donne accès qu'à la candidature concernée et ne remplace pas la vérification d'e-mail ; il peut servir de preuve de possession lors d'une réclamation ultérieure (`CandidateClaim`).

### 5.3 Évaluation et sélection

1. Le programme active le module `SELECTION` et crée un `SelectionRound` (`OPEN`).
2. Les critères sont rattachés au tour (`ProgramCriterion.roundId`) ; les critères historiques sans tour sont rattachés au premier tour lors de l'activation.
3. Les évaluateurs sont affectés au tour via `ProgramMemberScope` (`EVALUATION_ROUND`) et, si nécessaire, à des candidatures précises (`APPLICATION`).
4. L'évaluateur crée un `ApplicationReview` (`DRAFT`), saisit un `ApplicationCriterionScore` par critère, puis soumet (`SUBMITTED`). Le score pondéré est calculé côté serveur.
5. `blindEvaluationMode`/`SelectionRound.blind` retirent l'identité du DTO avant l'affichage (le tour l'emporte sur le programme).
6. Le jury enregistre un `SelectionDecision` par tour (`SHORTLISTED`, `WAITLISTED`, `ACCEPTED`, `REJECTED`, `DISQUALIFIED`). La décision finale (`isFinal`) est unique par candidature.
7. La publication met à jour `ProgramApplication.decision`, `decisionAt`, `rank` et le statut via **`changeApplicationStatus`** (jamais une écriture directe de `status`/`statusId`), crée un événement `DECISION_RECORDED` et un audit.
8. Si le module `SELECTION` est désactivé, le programme fonctionne avec les statuts personnalisés et des décisions manuelles, sans tour ni revue.

### 5.4 Livrables et documents

- **Descendant :** `ProgramDocument` (organisation → candidats), visibilité `STAFF`, `CANDIDATE` ou `PUBLIC`. Un document `PUBLIC` exige un `FileAsset.storageClass = PUBLIC_CDN`.
- **Ascendant :** `DeliverableRequest` (demande) → `DeliverableSubmission` (dépôt) → `ApplicationDocument` versionné.
- **Dépôt libre :** `ProgramDropbox` → `ApplicationDocument` avec `dropboxId`.
- **Classification :** chaque `FileAsset` porte un `storageClass` (`PUBLIC_CDN`, `PRIVATE_ORG`, `PRIVATE_CANDIDATE`). Les pièces de candidature et livrables sont **toujours** `PRIVATE_CANDIDATE` et stockés hors de `public/uploads`.
- **Téléchargement :** route serveur unique (`/api/files/[fileAssetId]` ou URL signée courte) qui vérifie session/jeton, permission, scope, appartenance au programme et `scanStatus`. Aucun chemin de stockage n'est exposé.
- **Revue :** `DeliverableSubmission.status` passe à `ACCEPTED`, `REJECTED` ou `CHANGES_REQUESTED`, avec `feedback`, `reviewedByUserId`, `reviewedAt`, audit et notification.
- **Versions :** chaque nouveau fichier crée un `ApplicationDocument` avec `version + 1` et `supersedesId`. L'ancienne version reste accessible aux personnes autorisées, jamais au public.
- **Suppression :** logique (`deletedAt`) puis purge physique selon la politique de conservation (§5.6) ; toute suppression est auditée.

### 5.5 Invitations et communication

- **Invitation programme :** un membre avec `program.team.manage` crée un `ProgramInvitation` (token, rôle, scopes, expiration). L'e-mail contient un lien. À l'acceptation, création d'un `ProgramMember` et journalisation. La révocation passe le statut à `REVOKED`, conserve la trace et retire les permissions effectives.
- **Annonce :** `ProgramAnnouncement` + `AnnouncementRecipient`. Les canaux sont `EMAIL`, `IN_APP` ou `BOTH`. Les accusés de lecture sont stockés dans `AnnouncementRecipient.readAt`.
- **Message unitaire :** `ProgramMessage` reste le journal d'envoi (statut, erreur, provider ID). Il peut être lié à une annonce, une candidature ou un modèle.
- **Modèles :** `CommunicationTemplate` (organisation ou programme), avec variables et locale.

### 5.6 Politique de conservation des données

**[VALIDÉ]** La conservation est configurable par programme, avec des valeurs par défaut sûres et des exceptions documentées.

| Paramètre (`ProgramConfiguration`) | Rôle | Défaut proposé |
|---|---|---|
| `retentionDays` | Durée de conservation active après la fin du programme | Non défini (conservation) |
| `archiveAfterDays` | Passage automatique en archivage (lecture seule) | Non défini |
| `anonymizeAfterDays` | Anonymisation des données personnelles | Non défini |
| `deleteAfterDays` | Suppression/purge après archivage | Non défini |
| `retentionAction` | Action par défaut à l'échéance (`KEEP`, `ARCHIVE`, `ANONYMIZE`, `DELETE`) | `ARCHIVE` |
| `retentionExceptions` | Exceptions légitimes (obligation légale, litige, audit) | Vide |

**Règles :**

1. **Archivage avant suppression.** Par défaut, un dossier arrivé à échéance est archivé (`archivedAt`), pas supprimé. La suppression physique exige une configuration explicite et une validation.
2. **Anonymisation définitive et traçable.** L'anonymisation remplace les données identifiantes (`Candidate` e-mail, téléphone, `identitySnapshot`) tout en conservant les agrégats et la traçabilité. Elle est auditée et ne peut pas être annulée ; une copie de sauvegarde peut être conservée hors ligne selon la politique légale.
3. **Exceptions légitimes.** Une exception (`retentionExceptions`) suspend la purge pour un dossier donné, avec motif, auteur et date de réexamen. Elle est auditée.
4. **Droits des personnes.** Export et suppression sur demande (RGPD) sont traités comme des actions administratives explicites, avec vérification d'identité et audit. La suppression d'un compte ne détruit pas les obligations légales de conservation.
5. **Documents.** Un `FileAsset` peut être purgé indépendamment de la ligne métier ; `deletedAt` est posé d'abord, la purge physique suit la même politique.
6. **Journalisation.** Toute action de conservation (archivage, anonymisation, purge, exception) écrit un `AuditLog` avec l'acteur et le motif.
7. **Cohérence.** La conservation s'applique aux `ProgramApplication`, `FormResponse` liées, `Candidate`, `ApplicationDocument`, `DeliverableSubmission`, `ApplicationReview` et `AuditLog` (ce dernier avec une durée minimale légale, non purgé par défaut).

### 5.7 Opération unique de changement de statut

**[PROPOSÉ]** Toute transition passe par une seule fonction serveur `changeApplicationStatus(...)`. Aucun code ne doit écrire `ProgramApplication.status` ou `statusId` directement.

```ts
type ChangeApplicationStatusInput = {
  applicationId: string;
  target: ApplicationStatus;        // statut canonique cible
  displayStatusId?: string;         // libellé explicite, optionnel
  actor: { type: "USER" | "CANDIDATE" | "SYSTEM"; id?: string };
  reason?: string;
  expectedCurrent?: ApplicationStatus; // contrôle optimiste
};
```

**Séquence transactionnelle :**

1. `SELECT ... FOR UPDATE` sur `ProgramApplication` ; vérifier `programId` et, si fourni, `expectedCurrent`.
2. Vérifier la transition dans `APPLICATION_STATUS_TRANSITIONS` (table de transitions autorisées). Une transition non listée est refusée (`409`), jamais appliquée silencieusement.
3. Résoudre le libellé d'affichage :
   - si `displayStatusId` est fourni, charger le `ProgramStatus`, vérifier `statusId`, `programId` **et** `applicationStatus === target` ; la FK composite `(statusId, programId, status)` rejette en base tout écart ;
   - sinon, choisir le `ProgramStatus` `isDefault` pour `(programId, target)` ; à défaut, appliquer l'ordre déterministe de §3.3 ;
   - si aucun libellé ne correspond, `statusId = null` et l'affichage retombe sur le libellé canonique.
4. Mettre à jour **le couple** `status` et `statusId` dans la même instruction ; la FK composite `(statusId, programId, status) → ProgramStatus(id, programId, applicationStatus)` rejette toute incohérence de libellé **ou de programme**.
5. Écrire `ProgramApplicationEvent` de type `STATUS_CHANGED` avec `fromStatus`, `toStatus`, `statusId`, acteur et motif.
6. Écrire `AuditLog` (`application.status.changed`) avec l'état avant/après.
7. Si la transition l'exige, créer la notification et mettre à jour `submittedAt`/`withdrawnAt`/`archivedAt`.
8. `COMMIT` ; invalider les caches (`revalidatePath`/`revalidateTag`).

**Invariants :**

- Un dossier n'a qu'un seul état canonique : `status`. `statusId` ne peut désigner qu'un libellé dont `applicationStatus` est identique **et appartenant au même programme** (garanti par la FK composite à trois colonnes).
- Les transitions sont explicites et auditables ; `DRAFT → SUBMITTED` exige la validation de complétude et la présence d'une réponse principale.
- Les champs `submittedAt`, `withdrawnAt`, `archivedAt`, `decision`, `decisionAt` évoluent dans la même transaction que le statut, jamais séparément.
- Une transition concurrente est sérialisée par le verrou de ligne ; la seconde échoue proprement (`409`).
- L'événement et l'audit sont écrits même en cas d'échec de notification (la notification est une conséquence, pas une condition de la transition).

**Table de transitions (extrait) :**

| De | Vers autorisés |
|---|---|
| `DRAFT` | `SUBMITTED`, `WITHDRAWN`, `ARCHIVED` |
| `SUBMITTED` | `RECEIVED`, `UNDER_REVIEW`, `WITHDRAWN`, `DISQUALIFIED` |
| `RECEIVED` | `UNDER_REVIEW`, `CHANGES_REQUESTED`, `DISQUALIFIED` |
| `UNDER_REVIEW` | `SHORTLISTED`, `WAITLISTED`, `ACCEPTED`, `REJECTED`, `CHANGES_REQUESTED`, `WITHDRAWN`, `DISQUALIFIED` |
| `CHANGES_REQUESTED` | `SUBMITTED`, `UNDER_REVIEW`, `WITHDRAWN` |
| `SHORTLISTED` / `WAITLISTED` | `ACCEPTED`, `REJECTED`, `WITHDRAWN`, `DISQUALIFIED` |
| `ACCEPTED` / `REJECTED` | `ARCHIVED` (réouverture exceptionnelle auditée) |
| `WITHDRAWN` / `DISQUALIFIED` | `ARCHIVED` |

---

## 6. Stratégie de migration

### 6.1 Principes

1. **Aucune destruction avant la fin.** Toutes les colonnes et tables existantes sont conservées pendant la transition.
2. **Additif d'abord.** Créer les nouvelles tables/colonnes, backfiller, basculer le code, puis seulement déprécier/supprimer.
3. **Sauvegarde préalable.** `pg_dump` complet avant toute DDL, stocké hors dépôt, avec test de restauration.
4. **Répétable.** Chaque script de backfill est idempotent et peut être relancé sans doublon.
5. **Aucune donnée inventée.** Les réponses orphelines ne deviennent pas des candidatures automatiquement ; une reconstruction contrôlée est proposée séparément.
6. **Transaction.** Les backfills s'exécutent par lots transactionnels, avec journal de progression.
7. **Validation.** `prisma validate`, génération SQL avec `migrate dev --create-only`, revue manuelle, essai sur base shadow, puis application après autorisation.

### 6.2 Inventaire réel et effort

| Élément | Volume | Effort de migration |
|---|---:|---|
| Programmes | 3 | Faible |
| `ProgramForm` | 5 | Faible, déjà cohérent |
| `ProgramPhase` | 0 | Nul |
| `ProgramStatus` | 5 | Faible |
| `ProgramCriterion` | 3 | Faible |
| `ProgramApplication` | 0 | Nul |
| `ProgramEvaluation` | 0 | Nul |
| `ProgramMessage` | 0 | Nul |
| Réponses de programme | 6 | 3 complétées, 3 brouillons |
| Réponses reconstructibles | 2 | Formulaire mono-programme + e-mail valide |
| Réponse ambiguë | 1 | Formulaire partagé par 2 programmes |
| Réponses non reconstructibles | 3 | Brouillons sans e-mail |

### 6.3 Étapes de migration

#### Étape A — Schéma additif (aucune bascule de code)

1. Créer les énumérations et tables nouvelles : `Organization`, `OrganizationMember`, `OrganizationInvitation`, `ProgramConfiguration`, `ProgramModule`, `ProgramTemplate`, `ProgramMember`, `ProgramMemberScope`, `ProgramInvitation`, `ProgramStage`, `ProgramActivity`, `ProgramSpeaker`, `ProgramActivitySpeaker`, `ProgramDropbox`, `Candidate`, `CandidateEmailVerification`, `CandidateClaim`, `ProgramApplicationResponse`, `ProgramApplicationEvent`, `ProgramApplicationRevision`, `ApplicationNote`, `ApplicationAccessToken`, `ProgramTeam`, `ProgramTeamMember`, `SelectionRound`, `ApplicationReview`, `ApplicationCriterionScore`, `SelectionDecision`, `FileAsset`, `ProgramDocument`, `ApplicationDocument`, `DeliverableRequest`, `DeliverableSubmission`, `ProgramAnnouncement`, `AnnouncementRecipient`, `CommunicationTemplate`, `ProgramNotificationRule`, `AuditLog`, `ProgramSequence`. Les tables historiques `Form`, `FormResponse`, `Program`, `ProgramForm`, `ProgramPhase`, `ProgramStatus`, `ProgramCriterion`, `ProgramApplication`, `ProgramEvaluation`, `ProgramMessage` ne sont **pas** recréées.
2. Ajouter les colonnes nullables : `Program.organizationId`, `Program.slug`, `Program.templateId`, `Program.lifecycle`; `ProgramApplication.reference` (nullable d'abord), `candidateId`, `status`, `source`, dates, snapshots; `ProgramCriterion.roundId`, `order`, `isActive`; `ProgramMessage` champs de communication; `ProgramStatus.applicationStatus`, `isSystem`, `isFinal`, `isDefault`; `Candidate.emailNormalized`, `emailVerifiedAt`, `emailVerificationSource`, `claimedAt`, `mergedIntoId`; `FileAsset.storageClass`, `businessCategory`, `programId`, `applicationId`, `storageProvider`, `scanStatus`, `quarantinedAt`, `purgeAfter`, `deletedAt`; `ProgramConfiguration` champs de vérification e-mail, aveugle et rétention ; `ProgramForm.isPrimary`, `collectionMode`, `minResponses`, `maxPerApplication`; `ApplicationDocument.programId` ; `ProgramApplicationResponse.programId`, `formId`, `responseIndex`.
3. Créer les index et contraintes non bloquants. Les index partiels (`ProgramForm.isPrimary`, `ProgramApplicationResponse.isPrimary`, `SelectionDecision.isFinal`, `Candidate.emailNormalized` vérifié, `ProgramStatus.isDefault`) sont ajoutés en SQL brut, après vérification qu'aucune donnée existante ne viole l'unicité. **Ordre impératif pour `ProgramForm.isPrimary` :** le backfill C15 (B.1) doit être exécuté **avant** la création de l'index partiel, car l'index est créé sur des données déjà backfillées. `ProgramApplication.formResponseId` est actuellement **`String @unique` requis** : le rendre nullable avant de le déprécier (0 ligne concernée), puis retirer son `@unique`.
4. **FK composites et triggers** : ajouter les supports `UNIQUE (id, programId)`, `(id, formId)`, `(id, programId, applicationStatus)`, `FileAsset(id, programId)`, `FileAsset(id, applicationId)`, puis les FK composites de §3.13 et de §3.8 en `NOT VALID`, les valider après contrôle des données. Ajouter la FK de statut à trois colonnes. Installer ensuite, en SQL brut : `applicationId` immuable, les **deux** triggers différés de réponse principale (C16), le verrou et les triggers d'exclusivité des fichiers (C17), et le `CHECK` de cohérence des catégories. Aucun dossier existant (0 ligne) : validation immédiate possible. Les triggers et verrous sont testés en concurrence sur base temporaire avant application (§3.13, §3.8).
5. **Jetons** : `OrganizationInvitation`, `ProgramInvitation`, `CandidateEmailVerification` et `ApplicationAccessToken` sont **créés directement** avec `tokenHash`, `tokenPrefix`, `expiresAt`, `usedAt`/`maxUses`, `revokedAt` et `attempts` ; ils n'existent pas dans le schéma actuel, donc **aucun jeton historique n'est à convertir**. `EventInvitation` reste **intact** (aucune modification de sa colonne `token`). `VerificationToken` et `PasswordResetToken` restent hors périmètre. Ne jamais recopier un jeton brut dans `tokenHash` ; si une table historique devait être traitée un jour, elle serait révoquée/renouvelée (O16).
6. Ne rien supprimer. `Program.formId`, `ProgramPhase`, `ProgramEvaluation` et `Program.status` restent en place. Aucune colonne existante n'est renommée pendant cette étape.

> **Compatibilité Prisma préalable (constat réel).** Dans le schéma actuel, `ProgramApplication.status` est le **nom du champ de relation** vers `ProgramStatus` (via `statusId`) ; il n'existe aucune colonne scalaire `status`. L'ajout de `status ApplicationStatus` impose de renommer ce champ de relation en `statusLabel` (ou `statusRef`) dans le modèle Prisma. Ce renommage est purement côté client Prisma, sans DDL, mais il doit être coordonné avec les lectures existantes. De même, `FormResponse.programApplication` et `ProgramApplication.formResponse` forment une relation 1:1 dont la colonne `formResponseId` est aujourd'hui requise : la migration doit d'abord la rendre nullable.

#### Étape B — Backfill idempotent

> **Ordre [C15].** L'étape B.1 s'exécute **après A.2** (colonne `ProgramForm.isPrimary` créée avec `@default(false)`) et **avant A.3** (création de l'index partiel `("programId") WHERE "isPrimary" = true`). Créer l'index avant le backfill ne détecte pas les programmes sans formulaire principal et masque l'incohérence ; le backfill doit être vérifié d'abord.

1. **`ProgramForm.isPrimary` depuis `Program.formId` [C15].** Les trois programmes historiques possèdent déjà leurs lignes `ProgramForm` (5 lignes, 4 formulaires distincts). Le backfill ne crée **jamais** de formulaire et ne choisit **jamais** arbitrairement : il désigne comme principal le `ProgramForm` dont le couple `(programId, formId)` correspond exactement à `Program.formId`, et laisse les autres secondaires.

   **Précontrôle bloquant — à exécuter avant toute écriture :**

   ```sql
   DO $$
   DECLARE
     r       record;
     v_count int;
     v_ok    int := 0;
   BEGIN
     FOR r IN SELECT "id", "formId" FROM "Program" WHERE "formId" IS NOT NULL LOOP
       SELECT count(*) INTO v_count
       FROM "ProgramForm"
       WHERE "programId" = r."id" AND "formId" = r."formId";

       IF v_count = 0 THEN
         RAISE EXCEPTION 'C15: programme % — aucun ProgramForm pour formId % ; résolution explicite requise', r."id", r."formId";
       ELSIF v_count > 1 THEN
         RAISE EXCEPTION 'C15: programme % — % ProgramForm pour formId % ; ambiguïté, arrêt sans choix arbitraire', r."id", v_count, r."formId";
       END IF;

       v_ok := v_ok + 1;
     END LOOP;
     RAISE NOTICE 'C15: % programme(s) avec formId vérifié(s)', v_ok;
   END $$;
   ```

   **Backfill idempotent :**

   ```sql
   -- 1) Le formulaire référencé par Program.formId devient principal
   UPDATE "ProgramForm" pf
   SET "isPrimary" = true
   FROM "Program" p
   WHERE p."formId" IS NOT NULL
     AND pf."programId" = p."id"
     AND pf."formId"   = p."formId"
     AND pf."isPrimary" IS DISTINCT FROM true;

   -- 2) Tous les autres formulaires du même programme restent secondaires
   UPDATE "ProgramForm" pf
   SET "isPrimary" = false
   FROM "Program" p
   WHERE p."formId" IS NOT NULL
     AND pf."programId" = p."id"
     AND pf."formId" IS DISTINCT FROM p."formId"
     AND pf."isPrimary" IS DISTINCT FROM false;
   ```

   **Postcontrôle bloquant — exactement un principal par programme concerné :**

   ```sql
   DO $$
   DECLARE
     r       record;
     v_count int;
   BEGIN
     FOR r IN SELECT "id" FROM "Program" WHERE "formId" IS NOT NULL LOOP
       SELECT count(*) INTO v_count
       FROM "ProgramForm"
       WHERE "programId" = r."id" AND "isPrimary" = true;

       IF v_count <> 1 THEN
         RAISE EXCEPTION 'C15: programme % — % formulaire(s) principal(aux), exactement 1 attendu', r."id", v_count;
       END IF;
     END LOOP;
   END $$;
   ```

   **Comportement attendu.**

   - Programme 1 (`formId` = B, `ProgramForm` = A + B) → B principal, A secondaire.
   - Programme 3 (`formId` = C, `ProgramForm` = C + D) → C principal, D secondaire.
   - Programme 2 (formulaire partagé C) → la primauté n'est déduite que si `Program.formId` non nul et correspond à une ligne **unique**. Si `Program.formId` est `NULL`, **aucun** formulaire n'est promu : le programme est signalé pour désignation manuelle. Le nombre exact de programmes avec `formId` non nul doit être confirmé à l'exécution ; le script ne devine rien.
   - Un programme sans `formId` mais avec des `ProgramForm` n'entre pas dans le postcontrôle « exactement un » : il n'a pas de référence historique. Il est listé par un rapport en lecture seule et devra recevoir un principal explicitement lors de la configuration.
   - **Rejeu :** les deux `UPDATE` sont filtrés par `IS DISTINCT FROM` ; un second passage ne modifie aucune ligne. Les pré/postcontrôles sont déterministes et réussissent sur l'état déjà backfillé. Aucun doublon ne peut apparaître (`@@unique([programId, formId])`).
   - **En cas d'échec :** la transaction de migration est annulée en bloc. Aucun formulaire n'est créé, aucun n'est choisi par défaut, aucune donnée n'est laissée à moitié migrée. La résolution est manuelle et documentée.

   L'insertion d'un `ProgramForm` manquant n'est **pas** effectuée par cette migration. Si un programme référence un formulaire absent, un script séparé, explicitement approuvé, peut le créer ; il ne fait pas partie du backfill automatique.
2. **Membres de programme** : créer un `ProgramMember` `OWNER` pour chaque `Program.userId`; un `ADMIN`/`COORDINATOR` pour `responsibleUserId` s'il existe; un `EVALUATOR` pour chaque `evaluators`. État actuel : 3 propriétaires, 0 responsable, 0 évaluateur.
3. **Configuration** : créer une ligne `ProgramConfiguration` par programme avec des valeurs sûres (`selectionEnabled = false`, `allowDrafts = true`, `requireVerifiedEmailForAnonymous = true`, `blindEvaluationMode = OFF`, `retentionAction = ARCHIVE`, `retentionDays = null`). Ne pas déduire l'activation de la sélection à partir des critères existants. Ne pas activer la rétention destructive sans validation de l'organisateur.
4. **Modules** : créer les lignes `ProgramModule` par défaut (`WORKFLOW`, `FORMS`, `APPLICATIONS`, `TEAM`, `AUDIT` activés ; `SELECTION` désactivé). L'organisateur active le reste.
5. **Étapes** : migrer `ProgramPhase` vers `ProgramStage` (0 ligne). Si des lignes existaient, conserver `id`, `name`, `description`, `startDate`, `endDate`, `order`, `programId`.
6. **Critères** : laisser `roundId = null` pour les 3 critères historiques. Ils restent affichables ; un tour sera créé à l'activation de la sélection.
7. **Statuts** : conserver les 5 `ProgramStatus`. **[VALIDÉ]** Ne pas mapper automatiquement les libellés vers `ApplicationStatus` ; renseigner `applicationStatus` explicitement pour les statuts utilisés, après revue. Les nouveaux dossiers utilisent `SUBMITTED` + un `statusId` par défaut seulement si `ProgramStatus.applicationStatus` est cohérent ; sinon `statusId = null` et l'affichage retombe sur la correspondance par défaut.
8. **Slugs** : générer un slug unique pour chaque programme à partir du titre, avec suffixe court. État actuel : 3 slugs.
9. **Références** : aucun dossier existant, donc aucune référence à générer. `ProgramSequence` initialisé à 1.
10. **Organisation. [VALIDÉ]** Ne créer aucune organisation automatiquement pour les 3 programmes historiques. `organizationId = null` et `userId` reste propriétaire. Une organisation pourra être créée puis rattachée **manuellement** et explicitement, avec audit. Aucun programme personnel n'est converti d'office.
11. **Stockage des fichiers (inventaire seulement)** : inventorier les fichiers existants (`public/uploads` et équivalents), calculer `checksum`, proposer une `businessCategory` et un propriétaire probable. **Aucun déplacement, aucune suppression.** Les fichiers sans donnée personnelle peuvent rester `PUBLIC_CDN`. Tout fichier lié à un candidat est **signalé** et son accès est restreint ; son reclassement physique attend l'arbitrage du backend privé et de l'antivirus (O2/O11/O18). Fichiers orphelins : signalés, non supprimés.
12. **Conservation** : initialiser `retentionAction = ARCHIVE` et laisser les durées à `null` (conservation) tant que l'organisateur n'a pas défini sa politique. Aucune purge automatique n'est activée par le backfill.
13. **Statuts par défaut** : ne pas définir `isDefault` automatiquement. Le backfill laisse tous les `ProgramStatus` sans défaut ; l'organisateur en choisit un par statut canonique, ou le service applique l'ordre déterministe et journalise l'avertissement.

#### Étape C — Reconstruction contrôlée des candidatures manquantes

Aucune candidature ne doit être créée automatiquement. Un script de diagnostic produit un rapport, puis une action explicite `reconstructApplications(programId, responseIds)` peut créer des dossiers.

Critères d'éligibilité :

- `FormResponse.completedAt` non nul ;
- formulaire rattaché à **un seul** programme via `ProgramForm` ;
- e-mail valide extractible (`respondentEmail` ou champ e-mail) ;
- aucune `ProgramApplication` existante pour cette réponse ;
- confirmation explicite de l'organisateur.

Traitement :

1. `Candidate` upsert par e-mail **vérifié** (ou rattachement à un `User` existant). Un e-mail non vérifié produit un dossier en `DRAFT` avec vérification à effectuer, jamais un `SUBMITTED` silencieux.
2. `ProgramApplication` avec `source = STAFF`, `status = SUBMITTED`, `reference` générée, `submittedAt = FormResponse.completedAt`.
3. `ProgramApplicationResponse` avec `isPrimary = true`, `programId`, `formId = programForm.formId`, `responseIndex = 0` ; `ProgramApplication.formResponseId` reste `null`. Le comptage transactionnel exige `COUNT(primary) = 1` avant `COMMIT`.
4. `ProgramApplicationEvent` de type `RECONSTRUCTED`, `metadata.reconstructed = true`.
5. `AuditLog` avec l'acteur et la liste des réponses traitées.
6. Notification éventuelle au candidat, avec jeton de reprise si anonyme.

État actuel :

- **2 réponses reconstructibles** : une sur le formulaire du programme 1, une sur le formulaire du programme 2 ; toutes deux complétées avec e-mail valide et formulaire mono-programme.
- **1 réponse ambiguë** : complétée avec e-mail valide, mais sur le formulaire partagé par les programmes 2 et 3. Le programme ne peut pas être déduit ; décision manuelle requise.
- **3 brouillons** : sans e-mail, non reconstructibles ; à laisser en l'état.

#### Étape D — Bascule du code

1. `ProgramForm` devient la source de vérité : lectures via `collectionForms`, écritures via `ProgramForm` uniquement.
2. `createProgramForm` cesse d'écrire `Program.formId`.
3. `POST /api/programs/[id]/forms` cesse de mettre à jour `Program.formId`.
4. Les pages `programs/page.tsx` et `configuration/page.tsx` lisent `ProgramForm` (le comptage et l'URL publique utilisent le formulaire `isPrimary`).
5. La soumission publique crée `ProgramApplication` + `Candidate` selon §5.1.
6. Les Server Actions passent par `requireProgramPermission`.
7. Les pages historiques continuent de fonctionner : `formId` et `ProgramEvaluation` restent lisibles.

#### Étape E — Nettoyage (après validation des pages reconstruites)

1. Supprimer les écritures puis la colonne `Program.formId`.
2. Supprimer la colonne dépréciée `ProgramApplication.formResponseId` après confirmation qu'aucune lecture ne l'utilise (toutes les réponses passent par `ProgramApplicationResponse`).
3. Supprimer `ProgramPhase` après migration complète vers `ProgramStage`.
4. Supprimer `ProgramEvaluation` après bascule vers `ApplicationReview`.
5. Déprécier `Program.responsibleUserId` et `Program.evaluators` au profit de `ProgramMember`.
6. Déprécier `Program.status` au profit de `Program.lifecycle`.
7. Conserver `ProgramStatus` comme liste d'affichage, avec `applicationStatus` explicite et contrôlé.
8. Supprimer `ProgramConfiguration.blindEvaluation` (alias) au profit de `blindEvaluationMode`.

### 6.4 Contraintes de compatibilité

- Les signatures des Server Actions existantes sont conservées ; les retours sont enrichis, pas cassés.
- Les pages `configuration`, `applications`, `evaluation`, `communication`, `reports`, `close` continuent de lire les anciens champs tant qu'elles ne sont pas reconstruites.
- `Program.formId` reste lisible jusqu'à la fin de la Phase 3.
- `Form` et `FormResponse` restent compatibles avec le recrutement (`RecruitmentCampaignForm`, `Candidature`). Ajouter `@@unique([id, formId])` à `FormResponse` est additif et sans impact sur les usages existants.
- Les quatre nouveaux modèles (`OrganizationInvitation`, `ProgramInvitation`, `CandidateEmailVerification`, `ApplicationAccessToken`) sont créés directement avec `tokenHash` ; aucun jeton de ces modèles n'existe aujourd'hui, donc rien n'est converti. `EventInvitation` conserve son jeton en clair et reste **intact** (O16).
- `ProgramApplication.formResponseId` devient nullable : les lectures existantes doivent tolérer `null` et privilégier `ProgramApplicationResponse`. Le champ de relation Prisma `ProgramApplication.status` est renommé `statusLabel` lors de l'ajout du scalaire `status` (changement côté client uniquement, sans DDL).
- Aucun fichier de `public/uploads` n'est déplacé pendant la Phase 2.1 ; seul l'inventaire en lecture seule est autorisé.
- Les routes `/programs` et `/programs/new` restent inchangées.
- La route publique `/f/[formId]` continue de fonctionner pour les formulaires sans programme ; le comportement « candidature » s'active uniquement si le formulaire est rattaché à un programme.

### 6.5 Sauvegarde, rollback et contrôle

1. `pg_dump --format=custom` avant DDL ; vérifier la restauration sur une base temporaire.
2. Exécuter la migration sur une base shadow ; comparer les counts et les contraintes.
3. Conserver le patch de baseline Phase 1 (`tracked-changes.patch`, SHA-256 `5A5BE3AF...E82A82`).
4. En cas d'échec : restaurer le dump, ne pas tenter de « réparer » par des suppressions manuelles.
5. Journaliser chaque étape de backfill (tableau de suivi ou fichier hors dépôt).
6. Aucune migration ne sera lancée sans validation explicite du schéma et de la stratégie.

---

## 7. Risques, décisions validées et points ouverts

### 7.1 Risques

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| Perte de données lors du DDL | Faible | Critique | Additif, dump complet, shadow DB, pas de suppression avant Phase 2.10 |
| Divergence `formId` / `ProgramForm` | Certaine (déjà constatée) | Élevé | `ProgramForm` source unique, arrêt des écritures `formId`, contrôle de cohérence |
| Réutilisation d'une réponse entre deux dossiers | Moyenne | Élevé | `ProgramApplicationResponse.formResponseId @unique`, réponse principale unique, copie explicite |
| Reconstruction erronée de candidatures | Moyenne | Élevé | Aucun backfill automatique, rapport + confirmation, audit `RECONSTRUCTED` |
| Collision d'identité candidat (même e-mail) | Moyenne | Moyen | Normalisation, unicité partielle seulement sur e-mail vérifié, pas de fusion automatique |
| Fuite d'identité en évaluation aveugle | Moyenne | Élevé | DTO serveur filtré, configuration par tour, tests dédiés, permission `application.view.contact` séparée |
| Élévation de privilèges via invitation ou scope | Faible | Élevé | Plafond de rôle, interdiction d'auto-octroi, seul le propriétaire nomme un admin, audit |
| Scope mal appliqué (liste ou détail) | Moyenne | Élevé | Filtre serveur systématique, helper unique, tests par rôle |
| Accès implicite d'un admin d'organisation | Moyenne | Élevé | Aucune permission déduite du rôle d'organisation ; délégation explicite et auditée |
| Concurrence sur la référence de dossier | Faible | Moyen | `ProgramSequence` + transaction, contrainte `@unique` |
| Migration d'enum/postgres bloquante | Faible | Moyen | Tables petites, migration hors pointe, `migrate diff` revu |
| Fuseaux horaires des activités | Moyenne | Moyen | Stockage UTC + `timezone` explicite, affichage local |
| Fichier confidentiel servi depuis un chemin public | Moyenne | Critique | `storageClass` privé, route serveur autorisée, audit d'inventaire avant ouverture |
| Analyse antivirus absente ou contournée | Moyenne | Élevé | `scanStatus`, quarantaine, refus de service des fichiers non `CLEAN` |
| Fuite de jeton de reprise | Faible | Élevé | Hash non réversible, expiration, révocation, usage borné, rotation |
| Jeton `EventInvitation` en clair, jamais validé mais exposé par l'API | Moyenne | Élevé (si un chemin de validation apparaît) | Ne pas réutiliser ce modèle ; `tokenHash` pour les 4 nouveaux systèmes ; restreindre `GET /api/events/[id]/admins` avant production (C18/O16) |
| Liaison automatique de comptes OAuth par e-mail | Moyenne | Élevé | Désactiver `allowDangerousEmailAccountLinking` ; réclamation explicite (O13) |
| Réponse principale absente sur un dossier soumis | Faible | Élevé | Verrou du dossier parent + comptage transactionnel + double trigger différé (O14) |
| Perte de la réponse principale par déplacement de `applicationId` | Faible | Moyen | `applicationId` immuable, rejeté par trigger (C16) |
| Double rattachement concurrent d'un `FileAsset` | Faible | Élevé | Advisory lock + `FOR UPDATE` + triggers inter-tables (C17/O19) |
| Fichier rattaché au mauvais programme ou dossier | Faible | Élevé | FK composites de portée + `CHECK` de catégorie (C17) |
| Course sur `responseIndex` en collecte répétable | Faible | Moyen | Verrou de ligne + `MAX(responseIndex)+1` + unique `(applicationId, programFormId, responseIndex)` |
| FK composites bloquantes à la migration | Faible | Moyen | Tables petites, `NOT VALID` puis `VALIDATE CONSTRAINT`, revue SQL |
| Statut `statusId` incohérent ou d'un autre programme | Faible | Élevé | FK composite `(statusId, programId, status)` + opération unique auditée |
| E-mail de vérification non délivré | Moyenne | Moyen | Renvoi limité, rate limiting, alternative de réclamation, support |
| Rétention excessive ou purge prématurée | Moyenne | Élevé | Défaut `ARCHIVE`, aucun `DELETE` automatique, exceptions documentées, validation juridique |
| Régressions sur les 92 fichiers suivis | Faible | Élevé | Aucune modification hors périmètre, baseline conservée, typecheck/build/smoke |
| Cache Next.js après changement de statut | Moyenne | Faible | `revalidatePath`/`revalidateTag` sur les mutations |

### 7.2 Décisions validées

Les 14 décisions du 10/12/2026 sont intégrées. Le tableau indique où chacune est mise en œuvre dans la cible. Les décisions C15–C19 de la révision 5 sont synthétisées en §3.15 et ne modifient aucune de ces 14 décisions.

| # | Décision | Statut | Emplacement dans la cible |
|---:|---|---|---|
| 1 | Programmes historiques `organizationId = null` ; nouveaux programmes personnels ou rattachés ; organisation non obligatoire | **Validée** | §2.1.1, §3.3, §6.3 Étape B.10 |
| 2 | Compte candidat facultatif ; candidature anonyme avec e-mail vérifié sauf configuration contraire | **Validée** | §2.1.9, §3.3 `requireVerifiedEmailForAnonymous`, §3.6, §5.1 |
| 3 | Brouillons pris en charge ; reprise sécurisée pour anonymes | **Validée** | §3.6 `ApplicationAccessToken`, §5.2 |
| 4 | Une `FormResponse` n'est jamais partagée mutable ; réutilisation par copie indépendante et traçable | **Validée** | §2.1.11, §3.6 `ProgramApplicationResponse`, §5.1 |
| 5 | `ApplicationStatus` source de vérité ; `ProgramStatus` pour l'affichage avec correspondance explicite | **Validée** | §2.1.6, §3.10, §6.3 Étape B.7 |
| 6 | Module de sélection désactivé par défaut, activable par programme | **Validée** | §3.3 `selectionEnabled`, §6.3 Étape B.3/B.4 |
| 7 | `ProgramPhase` → `ProgramStage` sous réserve des dépendances et de la compatibilité | **Validée sous réserve** | §3.4, §3.10, §6.3 Étapes B.5/E.3 ; vérification en Phase 2.1 |
| 8 | Formulaire principal garanti par `isPrimary` + index partiel PostgreSQL unique | **Validée** | §3.5, §3.12 |
| 9 | Rôles métier prédéfinis ; permissions granulaires et scopes ; exceptions explicites et auditées | **Validée** | §2.1.7, §4.1–4.5 |
| 10 | Pas d'accès implicite de l'admin d'organisation ; délégation explicite et contrôlée | **Validée** | §2.1.2, §3.2, §4.3.7, §4.4 |
| 11 | Évaluation aveugle facultative, configurable par programme ou par tour, recommandée selon contexte | **Validée** | §3.3 `blindEvaluationMode`, §3.7 `SelectionRound.blind`, §4.3.4 |
| 12 | Conserver `FileAsset` ; stockage privé pour documents confidentiels et pièces candidats | **Validée** | §3.8, §5.4 |
| 13 | Politique de conservation configurable (durée, archivage, suppression/anonymisation, accès, exceptions) | **Validée** | §3.3 `ProgramConfiguration`, §5.6 |
| 14 | Migration progressive : développement, tests, sauvegarde vérifiée, additif, vérifications, production après validation | **Validée** | §6.1–6.5 |

### 7.3 Compromis, contraintes techniques et décisions encore ouvertes

#### Compromis assumés

1. **Coexistence temporaire de `Program.formId` et `ProgramForm`.** Le maintien de l'ancienne colonne évite une rupture, au prix d'une double lecture transitoire. La règle est stricte : `ProgramForm` fait foi, `formId` n'est plus écrit, et la colonne disparaît en Phase 2.10.
2. **Deux modèles de statut.** `ApplicationStatus` (règles) et `ProgramStatus` (affichage) répondent à des besoins différents. Le compromis est une correspondance explicite obligatoire et un contrôle applicatif, plutôt qu'une fusion qui casserait les 5 statuts existants.
3. **Organisation optionnelle.** Cela affaiblit l'isolation implicite et rend la revérification serveur indispensable. C'est le prix de la compatibilité avec les programmes personnels et historiques.
4. **Identité candidat inline par défaut.** Un candidat peut postuler sans compte, ce qui réduit la friction mais impose vérification d'e-mail, jetons de reprise et réclamation.
5. **Stockage privé.** La sécurité augmente, mais chaque téléchargement passe par le serveur : coût de bande passante, latence et besoin de cache/CDN signé.
6. **Renommage `ProgramPhase` → `ProgramStage`.** Le renommage préserve la compatibilité SQL mais exige de vérifier toutes les dépendances applicatives avant la bascule.
7. **Snapshots de dossier.** `identitySnapshot`/`dataSnapshot` figent la candidature au moment de la soumission ; c'est nécessaire pour l'audit, mais toute correction doit être explicite et versionnée.
8. **Audit exhaustif.** Le volume peut croître rapidement ; l'arbitrage est de tout tracer pour les actions sensibles, avec une politique de conservation et d'archivage dédiée.
9. **FK composites.** Elles déplacent une partie de l'intégrité vers PostgreSQL, au prix de colonnes dénormalisées (`programId`, `formId`) et de contraintes `@@unique` supplémentaires. C'est un investissement de schéma volontaire pour éviter les incohérences cross-programme.
10. **Jetons hachés non migrables.** Un hash ne permet pas de retrouver le jeton brut. Les quatre systèmes cibles étant nouveaux, aucun jeton n'est à convertir ; si une table historique hors périmètre (`EventInvitation`, `VerificationToken`) devait l'être un jour, ses jetons en attente seraient révoqués/renouvelés, jamais convertis. C'est un compromis de sécurité assumé.

#### Contraintes techniques

1. **Index partiels PostgreSQL.** `isPrimary` (formulaire et réponse), `isFinal` (décision), `isDefault` (statut) et `emailNormalized` vérifié ne sont pas exprimables en Prisma ; ils nécessitent du SQL brut dans la migration et une vérification post-application.
2. **Stockage actuel.** `public/uploads` n'est pas compatible avec des pièces confidentielles. Le passage à un stockage privé (disque non servi ou objet) est une condition, pas une option.
3. **Absence de runner de tests.** La validation repose aujourd'hui sur `typecheck`, `build` et smoke HTTP. Les tests d'autorisation (rôles, scopes, deny, cross-programme) doivent être ajoutés avant la Phase 2.3.
4. **Délivrabilité e-mail.** La vérification et les jetons dépendent d'un fournisseur fiable, avec rate limiting et gestion des rebonds.
5. **Baseline du dépôt.** 92 fichiers suivis sont déjà modifiés ; toute migration doit rester strictement additive et ne pas toucher aux pages métier existantes avant leur reconstruction.
6. **Enums Prisma.** L'ajout de valeurs est additif ; leur retrait est différé. Les migrations d'enum doivent être revues pour éviter un verrouillage long.
7. **Multi-tenant nullable.** `organizationId` nullable impose que chaque requête vérifie explicitement le périmètre, sans s'appuyer sur un `tenantId` global.
8. **Relations composites Prisma.** Les FK multi-champs exigent des `@@unique` correspondants et peuvent compliquer les `include`/`select` ; le schéma doit être validé par `prisma validate` avant génération.
9. **Triggers métier.** Le « exactement une » et le mode `SINGLE` reposent sur des triggers : ils ajoutent de la logique en base, à versionner et à tester comme du code. Le trigger de réponse principale doit exister **sur les deux tables** (réponses et dossier) pour couvrir tous les chemins ; sinon la garantie reste applicative.
10. **Exclusivité des fichiers.** Les triggers inter-tables ajoutent un coût d'écriture et une logique métier en base ; l'alternative (table d'attachement unique) est documentée en O19.
11. **Compatibilité recrutement.** `Form`/`FormResponse` sont partagés avec `RecruitmentCampaign`/`Candidature` ; aucune migration ne doit altérer leur comportement.

#### Décisions encore ouvertes

> **Lecture de ce tableau.** O14 et O19 ne sont plus des choix ouverts : la solution est retenue (double trigger différé ; verrou + triggers inter-tables). Elles restent listées avec la validation par test qui les clôt. Les autres points restent de vraies décisions à prendre.

| # | Question ouverte | Impact | Recommandation |
|---:|---|---|---|
| O1 | Fournisseur et format exact de vérification e-mail (lien, code, durée, renvoi) | Moyen | Lien signé + code de secours, 24 h, renvoi limité |
| O2 | Backend de stockage privé (S3, R2, disque non servi) et stratégie de migration des fichiers existants | Élevé | Stockage objet privé + URLs signées courtes ; inventaire avant bascule |
| O3 | Durées légales de conservation et validation DPO/juridique | Élevé | Laisser `retentionDays = null` par défaut ; documenter par programme |
| O4 | Un admin d'organisation peut-il disposer d'un « break-glass » audité ? | Moyen | Oui, mais délégation explicite, limitée dans le temps, double validation et audit |
| O5 | Précédence entre `blindEvaluationMode = PER_PROGRAM` et `SelectionRound.blind` | Faible | Le tour l'emporte s'il est défini ; sinon le programme ; sinon `OFF` |
| O6 | Politique de fusion manuelle de deux `Candidate`/`User` | Moyen | Aucune fusion automatique ; outil administratif tracé, avec conservation de la source |
| O7 | Autoriser plusieurs candidatures d'un même candidat au même programme (équipes, catégories) | Moyen | `maxApplicationsPerCandidate` configurable ; pas de doublon implicite |
| O8 | Gouvernance du mapping des 5 `ProgramStatus` existants vers `ApplicationStatus` | Moyen | Revue manuelle par programme, pas de mapping automatique |
| O9 | Durée et accès au journal d'audit | Moyen | Conservation longue, accès restreint à `audit.view`, export contrôlé |
| O10 | Internationalisation des formulaires et des e-mails | Faible | `locale` par programme ; traduction différée |
| O11 | Fournisseur d'analyse antivirus et politique de quarantaine | Élevé | Obligatoire avant ouverture des dépôts de fichiers |
| O12 | Résidence des données et sous-traitants | Moyen | À cadrer avec le juridique avant production |
| O13 | Politique de liaison de comptes OAuth (`allowDangerousEmailAccountLinking`) | Élevé | Désactiver le lien automatique par e-mail ; rattachement explicite via réclamation |
| O14 | **Décidé** — « exactement une » réponse principale : `applicationId` immuable + verrou parent + double trigger différé | Moyen (validation) | Solution retenue, garantie SQL si les deux triggers sont installés ; valider par les 10 tests concurrents de §3.13 sur base temporaire |
| O15 | Périmètre des formulaires `REPEATABLE` et plafonds par défaut | Moyen | Réserver aux purposes compatibles, `maxPerApplication` explicite |
| O16 | Jeton en clair de `EventInvitation` (hors périmètre) : jamais validé, sans expiration, exposé par `GET /api/events/[id]/admins` | **Moyen** (Élevé si un chemin de validation apparaît) | Ne pas modifier dans cette mission ; nouveaux modèles créés en `tokenHash` ; corriger l'exposition et décider d'une révocation/rotation avant production |
| O17 | Gouvernance de la table de transitions et des statuts par défaut | Moyen | Table versionnée, revue par programme, défaut explicite |
| O18 | Stratégie d'inventaire et de reclassement des fichiers `public/uploads` | Élevé | Inventaire lecture seule, aucun déplacement avant O2/O11 |
| O19 | **Décidé** — exclusivité des fichiers : verrou `FileAsset` + triggers inter-tables (table polymorphe non retenue) | Moyen (validation) | Valider par les 10 tests concurrents de §3.8 ; la table d'attachement unique reste une alternative documentée, non retenue |

#### Risques nécessitant encore une décision explicite

1. **Stockage privé (O2/O11).** Tant que le backend et l'antivirus ne sont pas arbitrés, les pièces confidentielles ne doivent pas être ouvertes au dépôt en production.
2. **Rétention (O3).** Une politique de suppression ou d'anonymisation ne peut être activée sans validation juridique ; le défaut reste l'archivage.
3. **Break-glass organisation (O4).** Sans décision, aucun accès d'urgence n'est accordé : le propriétaire du programme reste le seul recours.
4. **Vérification e-mail (O1).** Le choix du fournisseur conditionne la faisabilité de la candidature anonyme ; en attendant, `requireCandidateAccount = true` est le repli sûr.
5. **Fusion d'identités (O6).** En l'absence d'outil, les doublons restent séparés et la réclamation reste la voie officielle.
6. **Liaison OAuth (O13).** Tant que `allowDangerousEmailAccountLinking` reste actif, la règle « aucune fusion automatique » n'est pas respectée pour Google ; à corriger avant production.
7. **Réponse principale (O14).** Décision retenue : `applicationId` immuable, verrou du dossier parent, deux triggers différés. La garantie est SQL si les deux triggers sont installés, applicative sinon (transaction verrouillée). Reste à valider par les tests concurrents sur base temporaire.
8. **Fichiers existants (O18).** Aucun déplacement ni reclassement tant que le stockage privé et l'antivirus ne sont pas choisis ; les fichiers sensibles déjà publics doivent être identifiés et restreints.
9. **Exclusivité des fichiers (O19).** Décision retenue : verrou `FileAsset` + triggers inter-tables. Tant qu'ils ne sont pas appliqués, l'exclusivité repose sur le service et n'est pas garantie en SQL ; les tests concurrents doivent précéder la mise en production.

---

## 8. Plan d'implémentation en sous-phases

| Sous-phase | Contenu | Critère de sortie |
|---|---|---|
| **2.0 — Validation** | Ce rapport, décisions validées §7.2, points ouverts §7.3 | Validation écrite du schéma et de la stratégie |
| **2.1 — Schéma additif** | Enums, tables, colonnes nullables, index (dont partiels SQL) ; SQL généré et revu ; essai shadow — procédure détaillée en §10 | `prisma validate`, migration dry-run OK, aucune donnée modifiée |
| **2.2 — Backfill** | `ProgramForm`, membres, configuration, modules, slugs, étapes, inventaire fichiers | Counts cohérents, scripts idempotents, rollback testé |
| **2.3 — Autorisations** | `permissions.ts`, `authorization.ts`, évolution de `access.ts`, garde des Server Actions, tests d'autorisation | Matrice couverte, refus par défaut, tests rôles/scopes, typecheck/build |
| **2.4 — Candidatures** | `Candidate`, vérification e-mail, réclamation, soumission publique, dossier, événements, brouillons, retrait, jetons | Soumission de bout en bout, doublons impossibles, reprise sécurisée, audit écrit |
| **2.5 — Workflow** | Étapes, activités, calendrier, intervenants, notifications | CRUD serveur, réorganisation/report/annulation, audit |
| **2.6 — Sélection** | Tours, critères, revues, scores, décisions, classement, évaluation aveugle | Évaluation scopée, aveugle configurable, décision finale unique |
| **2.7 — Documents et livrables** | `FileAsset` privé, documents descendants, dépôts, versions, revue, antivirus | Upload contrôlé hors public, versions, statuts, scan, audit |
| **2.8 — Communication** | Annonces, ciblage, modèles, accusés de lecture, historique | Envoi ciblé, lecture tracée, journal |
| **2.9 — Équipe et audit UI** | Invitations, acceptation, révocation, rôles/scopes, journal | Invitation de bout en bout, plafond de rôle, audit consultable |
| **2.10 — Nettoyage** | Suppression des dépréciations après migration des pages | `formId`, `formResponseId`, `ProgramPhase`, `ProgramEvaluation` retirés proprement |

Chaque sous-phase respecte : aucune régression, typecheck, build, smoke test, protection du travail existant, aucun commit sans autorisation.

---

## 9. Conséquences sur les pages et modules existants

### 9.1 Pages et routes

| Élément | Impact |
|---|---|
| `/programs` (liste) | Comptage des formulaires via `ProgramForm` ; utilisation de `lifecycle` à terme |
| `/programs/vue-ensemble` | KPI via `ProgramApplication` réels ; aucune donnée fictive |
| `/programs/[id]` (shell + overview) | Rôle et permissions réels ; modules activés ; lien vers les nouvelles vues |
| `/programs/[id]/configuration` | Doit cesser d'afficher `program.formId` comme source ; utiliser le formulaire principal `ProgramForm`. Workflow et critères deviennent des vues dédiées |
| `/programs/[id]/applications` | Doit lire `ProgramApplication` avec statut canonique, référence, candidat, dates, événements |
| `/programs/[id]/evaluation` | Doit utiliser `SelectionRound`, `ApplicationReview`, `ApplicationCriterionScore`, `SelectionDecision` |
| `/programs/[id]/communication` | Doit utiliser `ProgramAnnouncement`, `CommunicationTemplate`, `AnnouncementRecipient`, `ProgramMessage` |
| `/programs/[id]/reports` | Agrégats sur les nouveaux statuts et décisions ; export |
| `/programs/[id]/close` | Transition `lifecycle = CLOSED`, archivage, décisions finales |
| `/programs/new` | Création d'un programme rattaché à une organisation (ou personnel), template et modules |
| `/formbuilder` | Inchangé ; le Form Builder reste la source de création des formulaires |
| `/f/[formId]` | Inchangé pour un formulaire autonome ; comportement candidature si rattaché à un programme |
| `/programs/[id]/(workspace)` | Shell Phase 1 conservé ; menus filtrés par permissions et modules |
| `/recruitment/*` | Inchangé ; `Form`/`FormResponse` partagés, aucune migration |

### 9.2 Server Actions et routes API

- `app/programs/actions.ts` : ajout de `requireProgramPermission` sur chaque action. `createProgramForm` n'écrit plus `formId`. `getProgramById` et `getPrograms` lisent `ProgramForm` et les nouveaux statuts.
- `app/api/programs/[id]/forms/route.ts` : supprimer l'écriture `formId`, valider `purpose` et `isPrimary`.
- `app/api/forms/[formId]/responses/route.ts` : conserver la validation existante ; déléguer la création du dossier à un service transactionnel `submitProgramApplication`.
- Nouvelles routes : `/api/programs/[id]/applications`, `/api/programs/[id]/applications/[applicationId]`, `/api/programs/[id]/selection/...`, `/api/programs/[id]/documents/...`, `/api/programs/[id]/announcements`, `/api/programs/[id]/invitations`, `/api/candidate/applications/...`.
- Toutes les routes vérifient session, permission, scope et appartenance au programme avant lecture/écriture.

### 9.3 Modèles existants non concernés

- `EventInvitation` : conservé, non modifié. **N'est pas un modèle de jeton** : `token` est en clair, jamais validé, sans expiration (C18) ; les nouveaux systèmes utilisent `tokenHash`.
- `OrganizationProfile` : conservé comme fiche publique. Aucune migration.
- `IndividualProfile` : conservé ; pourra alimenter `Candidate.profileData` lors de la création d'un candidat.
- `RecruitmentCampaign`, `RecruitmentCampaignForm`, `Candidature` : conservés ; le recrutement garde son propre cycle.
- `Form`, `FormResponse` : conservés ; le Form Builder et les réponses existantes restent compatibles.

### 9.4 Sécurité et exploitation

- Toutes les actions sensibles produisent un `AuditLog`.
- Les exports et téléchargements vérifient la permission, le scope, le programme et `scanStatus` avant émission.
- Les quatre systèmes de jetons utilisent `tokenHash` (HMAC-SHA-256), expiration, révocation, usage contrôlé et absence de jeton brut dans les logs. `EventInvitation` (jeton en clair historique) reste **hors périmètre et intact**.
- Les FK composites garantissent en base qu'une réponse, un formulaire et un dossier appartiennent au même programme et au même formulaire.
- Le libellé de statut est relié au statut canonique **et au même programme** par FK composite à trois colonnes ; aucune écriture directe de `status`/`statusId` hors de `changeApplicationStatus`.
- Les fichiers `PRIVATE_ORG`/`PRIVATE_CANDIDATE` sont stockés hors de `public/uploads`, mis en quarantaine avant analyse, contrôlés (type, taille, nom, checksum, antivirus) et servis via une route autorisée, jamais par un chemin public devinable. Un `FileAsset` n'appartient qu'à un seul document, garanti par `fileAssetId @unique` dans chaque table, le verrou `FileAsset` et les triggers inter-tables ; l'appartenance au programme/dossier est garantie par les FK composites (C17).
- Le propriétaire du programme a un accès total sans scope, mais reste soumis aux restrictions système (compte, module, archivage) ; il n'est jamais bloqué par un deny de membre.
- Aucun droit de programme n'est déduit du rôle d'organisation ; la délégation est explicite et auditée.
- `User.emailVerified` n'est jamais présumé : la vérification candidate est explicite et tracée par `emailVerificationSource`.
- Les erreurs serveur ne doivent pas révéler l'existence d'un dossier ou d'un membre non autorisé (404 plutôt que 403 lorsque nécessaire).
- Les 92 fichiers suivis et les 3 fichiers non suivis de la baseline restent protégés ; aucun commit ni stash sans autorisation.

---

## 10. Préparation de la phase 2.1 — Implémentation du schéma

Cette section fixe l'ordre de travail du passage à l'implémentation. Elle ne remet pas en cause les décisions des révisions 1 à 5.

1. **Vérifier une dernière fois le schéma réel.** Relire `prisma/schema.prisma` et les dépendances des modèles concernés (`Program`, `ProgramForm`, `ProgramApplication`, `Form`, `FormResponse`). Confirmer les points de compatibilité déjà identifiés : `ProgramApplication.status` est un champ de relation à renommer `statusLabel` ; `formResponseId` est requis et doit devenir nullable ; `Program.formId` reste en place.
2. **Préparer les modifications additives de `prisma/schema.prisma`.** Enums, tables, colonnes nullables, relations et `@@unique` de support. Aucune suppression, aucun renommage de colonne SQL. Valider que les relations Prisma restent exprimables (optionalité homogène) et que les contraintes non exprimables restent en SQL brut.
3. **Générer la migration sans l'appliquer.** `bunx prisma migrate dev --create-only --name phase2_programs_schema`.
4. **Examiner et corriger le SQL généré.** Ajouter ou vérifier : FK composites, index partiels, `CHECK`, `applicationId` immuable, les deux triggers de réponse principale (C16), les triggers et verrous d'exclusivité des fichiers (C17), le backfill `ProgramForm.isPrimary` (C15) dans le bon ordre.
5. **Exécuter `prisma validate`.** Aucun avertissement bloquant ; les contraintes SQL brutes ne doivent pas être écrasées par une régénération.
6. **Tester sur une base PostgreSQL temporaire ou shadow.** `prisma migrate deploy` sur une base jetable, puis comparaison des counts, des contraintes et des index avec l'attendu.
7. **Vérifier le backfill, les contraintes, les triggers et la concurrence.** Rejouer les scripts de §6.3/B.1 (idempotence), puis les 10 tests de §3.13 (réponse principale) et les 10 tests de §3.8 (fichiers) avec **deux sessions** concurrentes.
8. **Exécuter le typecheck et le build.** `bun run typecheck` puis `bun run build`. Aucun smoke test destructif, aucune écriture sur la base réelle.
9. **Présenter le diff complet et les résultats avant toute application.** Le diff du schéma, le SQL de migration, les sorties de tests et les counts sont soumis à revue. Aucune migration n'est appliquée sur la base réelle sans validation explicite.

**Prérequis de mise en production, non bloquants pour le schéma.** Le choix du stockage privé (O2), le fournisseur antivirus (O11), la désactivation de `allowDangerousEmailAccountLinking` (O13) et l'inventaire des fichiers sensibles de `public/uploads` (O18) restent obligatoires **avant toute ouverture au public**, mais ils ne conditionnent pas les travaux de schéma, qui peuvent avancer sans exposer de fichier sensible. De même, `EventInvitation` reste intact et n'est pas un prérequis du schéma.

---

## Annexe A — Audit en lecture seule (commandes utilisées)

L'audit a été réalisé avec le client Prisma, sans écriture. Les scripts temporaires ont été supprimés immédiatement après exécution. Aucun fichier du dépôt n'a été modifié par l'audit.

Points vérifiés :

- counts de tous les modèles `Program*`, `Form*`, `User`, `OrganizationProfile`, `EventInvitation` ;
- cohérence `Program.formId` vs `ProgramForm` ;
- réponses liées aux formulaires de programme sans `ProgramApplication` ;
- présence d'un e-mail exploitable dans les réponses complétées ;
- propriétaires de programmes, responsables et évaluateurs ;
- distribution des statuts et critères ;
- intégrité des liens `ProgramApplication` → `FormResponse` (0 dossier).

## Annexe B — Correspondance conceptuelle

| Terme métier | Modèle(s) |
|---|---|
| Organisation | `Organization`, `OrganizationMember` |
| Programme | `Program`, `ProgramConfiguration` |
| Module activé | `ProgramModule` |
| Modèle de programme | `ProgramTemplate`, `ProgramType` |
| Étape | `ProgramStage` |
| Activité | `ProgramActivity`, `ProgramActivitySpeaker` |
| Collecte structurée | `ProgramForm` + `Form` |
| Boîte de dépôt | `ProgramDropbox` |
| Identité candidat | `Candidate` (+ `User`, `IndividualProfile`) |
| Vérification e-mail | `CandidateEmailVerification` |
| Réclamation de dossier | `CandidateClaim` |
| Reprise de dossier anonyme | `ApplicationAccessToken` |
| Dossier de candidature | `ProgramApplication` |
| Réponse | `FormResponse`, `ProgramApplicationResponse` |
| Statut d'affichage | `ProgramStatus` |
| Statut de cycle de vie | `ApplicationStatus` |
| Tour de sélection | `SelectionRound` |
| Critère | `ProgramCriterion` |
| Évaluation individuelle | `ApplicationReview`, `ApplicationCriterionScore` |
| Décision | `SelectionDecision` |
| Équipe | `ProgramMember`, `ProgramMemberScope`, `ProgramInvitation` |
| Document descendant | `ProgramDocument` |
| Document ascendant | `ApplicationDocument` |
| Fichier stocké | `FileAsset` (`storageClass` privé/public) |
| Demande de livrable | `DeliverableRequest` |
| Dépôt de livrable | `DeliverableSubmission` |
| Annonce | `ProgramAnnouncement`, `AnnouncementRecipient` |
| Modèle de message | `CommunicationTemplate` |
| Audit | `AuditLog`, `ProgramApplicationEvent` |

## Annexe C — État de protection du dépôt

- Branche : `main`, HEAD actuel `8cfc364` — commit documentaire de la révision 4, poussé sur demande explicite. La révision 5 est **non commitée**. Référence historique de la baseline Phase 1 : `f7b7cd4`.
- 92 fichiers suivis modifiés avant la Phase 1, ensemble inchangé après la Phase 1 et après la révision 5.
- 3 fichiers non suivis préexistants sauvegardés ; la sauvegarde de `public/uploads/d6e10804-….jpg` est absente, son intégrité n'est donc pas démontrable par hash — il n'a pas été modifié.
- Baseline Phase 1 conservée : `C:\Users\LENOVO\AppData\Local\Temp\opencode\eventflow-baseline-20261210-131950\` (`tracked-changes.patch`, SHA-256 `5A5BE3AF83EB08BEA7FA2BB80A5DDA798ED4C1C03C643CEE7A48A1DD5EE82A82`).
- Aucun `reset`, `checkout` destructif, `clean`, `stash`, `add` ou `commit` exécuté pendant la révision 5 ; aucun staging.
- `prisma/schema.prisma` non modifié ; aucune migration créée ou exécutée ; aucune donnée écrite.

---

**Fin du rapport de conception Phase 2 — révision 5 (dernière révision documentaire).**  
**Corrections intégrées :** C1–C9 (§3.13), C10–C14 (§3.14), C15–C19 (§3.15).  
**Décisions des révisions 1 à 5 :** conservées et couvertes (§7.2, §3.15).  
**Décisions encore ouvertes :** O1–O19 (§7.3) ; O14 et O19 sont tranchées, seuls leurs tests de validation restent à exécuter.  
**Décision attendue :** validation explicite du schéma cible, des modèles Prisma, de la règle unique de permissions (§4.6) et de la stratégie de migration — avant toute modification de `prisma/schema.prisma` ou toute migration. Aucune contrainte SQL n'a été exécutée. `EventInvitation` et `prisma/schema.prisma` n'ont pas été modifiés. La phase 2.1 ne démarre pas avant la revue de cette révision.



