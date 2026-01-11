# Guide de Déploiement sur GitHub Pages

## Configuration Initiale

1. **Créer un dépôt sur GitHub**
   - Allez sur GitHub et créez un nouveau dépôt
   - Nommez-le `calalt` (ou le nom de votre choix)

2. **Configurer GitHub Pages**
   - Allez dans Settings → Pages
   - Source : Sélectionnez "GitHub Actions"

3. **Pousser le code**
   ```bash
   cd calaltgit
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/VOTRE-USERNAME/calalt.git
   git push -u origin main
   ```

## Déploiement Automatique

Le workflow GitHub Actions (`.github/workflows/deploy.yml`) va automatiquement :
1. Builder le projet à chaque push sur `main`
2. Déployer le résultat sur GitHub Pages

## Important : Ajuster le Base Path

Si votre dépôt s'appelle autre chose que `calalt`, vous devez modifier `vite.config.ts` :

```typescript
base: process.env.NODE_ENV === 'production' ? '/NOM-DE-VOTRE-REPO/' : '/',
```

Par exemple, si votre repo s'appelle `mon-planning` :
```typescript
base: process.env.NODE_ENV === 'production' ? '/mon-planning/' : '/',
```

## Accès à l'Application

Une fois déployé, votre application sera accessible à :
- `https://VOTRE-USERNAME.github.io/calalt/`

## Déploiement Manuel (Alternative)

Si vous préférez déployer manuellement :

1. Build le projet localement :
   ```bash
   npm run build
   ```

2. Pousser le dossier `dist` sur la branche `gh-pages` :
   ```bash
   git subtree push --prefix dist origin gh-pages
   ```

   Ou utilisez l'action GitHub Pages Deploy dans les Settings.

