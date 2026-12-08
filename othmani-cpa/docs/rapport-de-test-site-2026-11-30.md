# Rapport de test : formulaires et clavardage Clara

Site Othmani CPA, 30 novembre 2026. Point 5 du rapport d'amélioration du cabinet.

## Ce qui a été vérifié et fonctionne

| Élément | Vérification | Résultat |
|---|---|---|
| Formulaire de contact (FR) | Envoi dans un navigateur, lecture de ce que le serveur transmet à la base | Demande transmise, message de confirmation affiché |
| Demande de rendez-vous (FR et EN) | Même essai : type, format, documents, jour et moment souhaités | Demande transmise avec le sujet « Rendez-vous : … » et le détail en tête du message |
| Enregistrement dans la vraie base (Canada) | Appel de la fonction d'enregistrement avec le rôle public, puis annulation de l'essai | Ligne créée, statut « nouveau », visible dans Prospects du tableau de bord |
| Consentement Loi 25 | Envoi sans cocher la case | Refusé par le navigateur et par le serveur |
| Envoi depuis un autre site | Requête avec une origine étrangère | Refusée |
| Piège à robots et limite d'envois | Déjà en place | 8 envois par 10 minutes par adresse IP ; 4 par heure par courriel ou téléphone |
| Clara : raccourcis | Ouverture de la fenêtre dans un navigateur | Le raccourci « Outils gratuits » a disparu ; « Nos services » et « Prendre rendez-vous » sont ajoutés |

## Ce qui a été corrigé

- Les demandes de rendez-vous ont maintenant leur propre page et arrivent avec un sujet clair.
- Clara ne mentionne plus les outils supprimés et sait passer la main.
- Si l'enregistrement d'une demande par Clara échoue, elle doit le dire et donner le téléphone et le courriel.

## Ce qui ne fonctionne pas encore

| Élément | État | Ce qu'il faut |
|---|---|---|
| Courriel de confirmation au client | **Non envoyé aujourd'hui** | Un compte d'envoi de courriels (Resend) relié au domaine othmanicpa.com |
| Avis au cabinet à chaque demande | **Non envoyé aujourd'hui** : la demande est seulement dans le tableau de bord | Le même compte, et l'adresse qui doit recevoir les avis |
| Indésirables | Non testable sans le compte d'envoi | Enregistrements SPF et DKIM sur le domaine |
| Texto de confirmation et rappels de rendez-vous | Non envoyés | Un compte Twilio (ou l'outil de réservation retenu) |
| Connexion du cabinet au tableau de bord | Impossible pour l'équipe tant que les courriels de connexion ne partent pas | Le même compte d'envoi, branché à la base |

Tant que ces comptes ne sont pas branchés, **une demande est enregistrée mais personne n'est averti** : il faut ouvrir le tableau de bord pour la voir.

## Ce qui n'a pas pu être testé d'ici

- Clara, outils retirés et transfert vers un humain : ses consignes ont été modifiées (elle ne doit plus parler de la calculatrice ni de « Dois-je m'inscrire ? », et doit proposer de transmettre la demande en donnant le téléphone et le courriel), mais son comportement réel reste à confirmer en ligne.
- Les réponses de Clara en conditions réelles (qualité, limites d'utilisation) : à faire sur le site en ligne.
- La réception dans une vraie boîte de courriel.

### Essai à faire sur le site en ligne (5 minutes)

1. Envoyer le formulaire de contact, puis une demande de rendez-vous.
2. Ouvrir le tableau de bord, section Prospects : les deux demandes doivent y être.
3. Demander à Clara : « Je veux parler à quelqu'un ». Elle doit proposer de transmettre la demande et donner le téléphone.
4. Lui demander : « Avez-vous une calculatrice de TPS ? ». Elle ne doit pas en proposer.
5. Lui demander : « Pouvez-vous me donner un rendez-vous mardi à 10 h ? ». Elle ne doit confirmer aucune date.
