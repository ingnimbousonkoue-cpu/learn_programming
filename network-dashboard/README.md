# 🖥️ Tableau de Bord de Supervision Réseau — SUPPTIC
### Optimisé pour Windows 11 Pro

---

## 📁 Structure du projet

```
network-dashboard/
├── server.js                   ← API backend (Node.js, Windows 11)
├── package.json
├── vite.config.ts
├── index.html
└── src/
    ├── main.tsx
    ├── styles/
    └── app/
        ├── App.tsx
        ├── routes.tsx
        ├── pages/
        │   ├── LoginPage.tsx
        │   └── DashboardPage.tsx   ← Connecté à l'API réelle
        └── components/
            ├── MetricCard.tsx
            ├── NetworkChart.tsx
            ├── DeviceStatus.tsx
            ├── AlertsPanel.tsx
            ├── PerformanceGauge.tsx
            ├── WifiInfoCard.tsx    ← NOUVEAU : infos WiFi détaillées
            ├── MetricDetailsDialog.tsx
            └── ui/                 ← shadcn/ui components
```

---

## 🚀 Installation et démarrage

### Prérequis
- **Node.js** v18+ : https://nodejs.org
- **Windows 11 Pro** avec PowerShell activé

### 1. Installer les dépendances

```bash
npm install
```

### 2. Lancer le serveur API (terminal 1)

```bash
node server.js
```

> Vous devriez voir :
> ```
> ╔══════════════════════════════════════════╗
> ║   API Métriques Réseau — Windows 11      ║
> ║   http://localhost:3001                  ║
> ╚══════════════════════════════════════════╝
> ```

### 3. Lancer le frontend (terminal 2)

```bash
npm run dev
```

> Ouvrir http://localhost:5173

### Ou lancer les deux en même temps

```bash
npm run start
```

---

## 🔐 Connexion

| Champ       | Valeur   |
|-------------|----------|
| Identifiant | `supptic` |
| Mot de passe | `cf`     |

---

## 📡 Métriques collectées (Windows 11)

| Métrique         | Commande utilisée                          | Fréquence |
|------------------|--------------------------------------------|-----------|
| Bande passante   | `Get-NetAdapterStatistics` (PowerShell)    | 5s        |
| Latence          | `ping -n 1 8.8.8.8`                        | 5s        |
| Perte de paquets | `ping -n 10 8.8.8.8`                       | 5s        |
| Infos WiFi       | `netsh wlan show interfaces`               | 5s        |
| Appareils réseau | `arp -a`                                   | 5s        |
| CPU              | `Get-CimInstance Win32_Processor` (PS)     | 5s        |
| RAM              | `os.totalmem() / os.freemem()` (Node.js)   | 5s        |

---

## ⚠️ Dépannage

### "Impossible de joindre le serveur API"
→ Vérifiez que `node server.js` est lancé dans un terminal séparé.

### Bande passante toujours à 0
→ Le premier appel retourne 0 (pas de delta disponible). Normal au démarrage.

### WiFi non détecté
→ Assurez-vous d'être connecté à un réseau WiFi (pas filaire uniquement).
→ Essayez `netsh wlan show interfaces` dans PowerShell pour vérifier.

### Erreur PowerShell
→ Ouvrez PowerShell en tant qu'administrateur et exécutez :
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## 🔧 Personnalisation

Pour changer l'IP cible du ping (par défaut `8.8.8.8`) :
- Ouvrir `server.js`
- Modifier `'ping -n 1 8.8.8.8'` par l'IP de votre passerelle ou serveur

Pour ajuster le refresh rate (défaut 5 secondes) :
- Ouvrir `src/app/pages/DashboardPage.tsx`
- Modifier `const REFRESH_INTERVAL = 5000;`
