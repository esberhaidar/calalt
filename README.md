# Calalt - Gestionnaire de Planning

Une application web moderne pour gérer des plannings récurrents et non-standard, conçue pour les alternants, apprentis et étudiants avec des calendriers rotatifs école/travail.

## 🎯 Fonctionnalités

### Création Manuelle de Planning
- Interface visuelle intuitive pour définir des plannings récurrents
- Support des cycles hebdomadaires et multi-semaines (2 semaines, 3 semaines, etc.)
- Types de jours personnalisables (École, Travail, Repos, et plus)
- Plages de dates flexibles avec date de fin obligatoire
- Éditeur visuel avec calendrier interactif
- Assignation de types de jours par simple clic
- Suppression d'assignations par clic droit

### Aperçu et Visualisation
- **Vue Semaine** : Visualisez votre planning semaine par semaine
- **Vue Mois** : Vue d'ensemble complète du mois avec jours codés par couleur
- **Vue Année** : Visualisation complète de l'année en un coup d'œil
- Différenciation visuelle claire des types de jours
- Navigation intuitive entre les périodes
- **Jours fériés français** : Option pour inclure les jours fériés français dans toutes les vues
- Les jours fériés prennent priorité sur les types de jours assignés

### Export et Intégration Calendrier
- **Export iCalendar (.ics)** : Compatible avec :
  - Google Calendar
  - Apple Calendar / Calendrier iOS
  - Microsoft Outlook
  - Toute application de calendrier standard
- Plages de dates d'export personnalisables
- Événements de 8h à 17h pour chaque jour
- Regroupement automatique des jours consécutifs du même type

### Export PDF
- Export du calendrier annuel en PDF
- Layout optimisé avec 4 mois par ligne (3 lignes)
- Inclusion optionnelle des jours fériés français
- Légende complète avec tous les types de jours
- Format paysage A4 professionnel
- Prêt pour impression

### Localisation Française
- Interface entièrement en français
- Format de date DD/MM/YYYY
- Semaine commençant le lundi
- Noms de jours et mois en français

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+ et npm

### Installation

1. Clonez le dépôt ou téléchargez les fichiers
2. Installez les dépendances :
```bash
npm install
```

3. Démarrez le serveur de développement :
```bash
npm run dev
```

4. Ouvrez votre navigateur à `http://localhost:5173`

### Build pour Production

```bash
npm run build
```

Les fichiers compilés seront dans le répertoire `dist`.

### Preview de Production

```bash
npm run preview
```

## 📖 Guide d'Utilisation

### Créer un Planning Manuel

1. Cliquez sur "Créer un Planning" dans la navigation
2. Entrez un nom pour votre planning
3. Choisissez entre un pattern hebdomadaire ou multi-semaines
   - **Hebdomadaire** : Se répète chaque semaine
   - **Multi-semaines** : Cycle de 2, 3, 4+ semaines
4. Définissez votre date de début
5. Définissez votre date de fin (obligatoire)
6. Cliquez sur les cellules du calendrier pour assigner des types de jours
   - Cliquez plusieurs fois pour faire défiler les types disponibles
   - Clic droit pour supprimer une assignation
7. Cliquez sur "Créer le Planning" pour sauvegarder

### Visualiser votre Planning

1. Après avoir créé un planning, naviguez vers "Aperçu"
2. Utilisez les boutons pour basculer entre les vues Semaine, Mois et Année
3. Utilisez les flèches pour naviguer entre les périodes
4. Cochez "Inclure les jours fériés" pour afficher les jours fériés français
5. En vue Année, utilisez le bouton "Exporter en PDF" pour télécharger le calendrier

### Exporter votre Calendrier

1. Naviguez vers "Exporter"
2. Ajustez la plage de dates d'export si nécessaire
3. Cliquez sur "Exporter le Calendrier" pour télécharger le fichier .ics
4. Importez le fichier dans votre application de calendrier préférée :
   - **Google Calendar** : Paramètres → Importer et exporter → Sélectionner un fichier
   - **Apple Calendar** : Double-cliquez sur le fichier .ics ou glissez-le dans l'application
   - **Outlook** : Fichier → Ouvrir et exporter → Importer/Exporter → Importer iCalendar (.ics)

## 🏗️ Détails Techniques

### Architecture

- **Frontend** : React 18 avec TypeScript
- **Build Tool** : Vite
- **Styling** : Tailwind CSS
- **Export PDF** : jsPDF pour la génération côté client
- **Export Calendrier** : Bibliothèque `ics` pour la génération iCalendar
- **Gestion des Dates** : date-fns avec locale française
- **Composants UI** : Lucide React pour les icônes
- **Sélecteur de Dates** : react-datepicker avec configuration française

### Structure du Projet

```
src/
├── components/              # Composants React
│   ├── ManualScheduleEditor.tsx   # Éditeur de planning manuel
│   ├── PreviewView.tsx            # Vues d'aperçu (semaine/mois/année)
│   ├── ExportPanel.tsx            # Panneau d'export iCal
│   └── ScheduleManager.tsx        # Gestionnaire de planning
├── types/                  # Définitions de types TypeScript
│   └── schedule.ts         # Types pour les plannings
├── utils/                  # Fonctions utilitaires
│   ├── recurrence.ts       # Logique de génération de planning
│   ├── calendarExport.ts  # Export iCalendar (.ics)
│   ├── pdfExport.ts       # Export PDF du calendrier annuel
│   ├── frenchHolidays.ts  # Calcul des jours fériés français
│   └── defaults.ts        # Configurations par défaut
├── App.tsx                 # Composant principal de l'application
└── main.tsx               # Point d'entrée de l'application
```

### Technologies Utilisées

- **React 18.2.0** : Bibliothèque UI
- **TypeScript 5.2.2** : Typage statique
- **Vite 5.0.8** : Build tool et dev server
- **Tailwind CSS 3.4.0** : Framework CSS utility-first
- **date-fns 3.0.0** : Manipulation de dates
- **ics 3.4.0** : Génération de fichiers iCalendar
- **jspdf 2.5.1** : Génération de PDF côté client
- **react-datepicker 4.25.0** : Composant de sélection de dates
- **lucide-react 0.344.0** : Bibliothèque d'icônes

### Optimisations de Performance

- Utilisation de `useMemo` pour mémoriser les calculs coûteux (jours fériés)
- Utilisation de `useCallback` pour mémoriser les handlers
- Calculs optimisés pour les cycles multi-semaines
- Génération efficace des jours de planning

## 📅 Jours Fériés Français

L'application calcule automatiquement les jours fériés français pour chaque année, incluant :

### Jours Fériés Fixes
- Jour de l'An (1er janvier)
- Fête du Travail (1er mai)
- Victoire 1945 (8 mai)
- Fête Nationale (14 juillet)
- Assomption (15 août)
- Toussaint (1er novembre)
- Armistice 1918 (11 novembre)
- Noël (25 décembre)

### Jours Fériés Variables (basés sur Pâques)
- Lundi de Pâques
- Ascension (39 jours après Pâques)
- Lundi de Pentecôte (50 jours après Pâques)

Les jours fériés sont calculés automatiquement et peuvent être inclus dans toutes les vues (semaine, mois, année) ainsi que dans l'export PDF.

## 🎨 Types de Jours Disponibles

L'application utilise trois types de jours prédéfinis :

- **École** : Bleu (#3b82f6) - Abréviation : É
- **Travail** : Vert (#10b981) - Abréviation : T
- **Repos** : Gris (#9ca3af) - Abréviation : R

Ces types de jours sont utilisés pour créer votre planning en cliquant sur les cellules du calendrier.

## 🌐 Support Navigateur

- Chrome/Edge (dernière version)
- Firefox (dernière version)
- Safari (dernière version)

## 📝 Scripts Disponibles

- `npm run dev` : Démarre le serveur de développement
- `npm run build` : Compile l'application pour la production
- `npm run preview` : Prévisualise le build de production
- `npm run lint` : Vérifie le code avec ESLint
- `npm test` : Lance les tests (si configurés)

## 🔧 Configuration

### Format de Date
- Format d'affichage : DD/MM/YYYY
- Première journée de la semaine : Lundi
- Locale : Français (fr)

### Export iCalendar
- Heure de début : 8h00
- Heure de fin : 17h00
- Format : iCalendar standard (.ics)

### Export PDF
- Format : Paysage A4
- Layout : 4 mois par ligne (3 lignes)
- Marges optimisées pour l'impression

## 💼 Option Pro

Les établissements peuvent personnaliser leurs calendriers avec l'option Pro. Contactez-nous à **contact@cojeco.fr** pour plus d'informations.

## 📄 Licence

MIT

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## 📧 Contact

Pour toute question ou demande de fonctionnalité, contactez **contact@cojeco.fr**

---

Développé avec ❤️ pour simplifier la gestion des plannings alternants et étudiants.
