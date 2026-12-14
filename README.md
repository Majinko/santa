# Secret Santa 2026

Slovenská vianočná aplikácia pre Lukáša, Ľuba, Justynu, Martinu, Kristínu, Daniela, Lenku a Mareka. React, TypeScript, Vite a Tailwind CSS vytvárajú statický web. Žrebovanie aj šifrovanie prebiehajú v prehliadači.

## Miestne spustenie

Použi Node.js 24 LTS a npm. V koreňovom priečinku spusti:

```sh
npm ci
npm run dev
```

Otvor lokálnu adresu vypísanú nástrojom Vite. Web Crypto funguje na localhost alebo cez HTTPS.

## Po rozoslaní odkazov

Hlavná stránka zobrazuje účastníkov a stav **Odkazy rozoslané**. V pôvodnom profile prehliadača môže organizátor pri každom mene znova použiť **Kopírovať odkaz**. Stránka číta pôvodnú sadu z miestneho úložiska danej domény. Žrebovanie je uzavreté. Účastník otvorí osobný odkaz zo svojej správy a klikne na **Rozbaliť darček**. Po animácii sa zobrazí pôvodne vyžrebované meno.

## Pravidlá a ochrana výsledkov

Ľubo vždy obdaruje Mareka a Marek vždy obdaruje Daniela. Žrebovanie premieša zvyšných šesť príjemcov algoritmom Fisher–Yates s náhodou z Web Crypto. Prijme iba rozdelenie, pri ktorom každý raz dáva a raz dostáva, nikto nemá sám seba a nevznikne vzájomná dvojica.

Každý odkaz má vlastný 256-bitový kľúč AES-GCM a náhodný 96-bitový inicializačný vektor. Kľúč, vektor a šifrované údaje vrátane overovacieho štítku sú za znakom `#`. Prehliadač túto časť adresy pri načítaní stránky neposiela serveru. Obrázok, písma a skripty sa načítavajú z toho istého webu.

Každý, kto má celý osobný odkaz, môže výsledok otvoriť, vrátane organizátora. Odkaz možno otvoriť opakovane. Identitu príjemcu aplikácia neoveruje.

## Testy a produkčný build

```sh
npm test
npm run build
npm run preview
```

Testy kontrolujú všetky pravidlá na 1 000 žrebovaniach, samostatné kľúče, dešifrovanie odkazov a odmietnutie poškodených údajov alebo nesprávneho kľúča. Build overí TypeScript a vytvorí adresár `dist`.

## Nasadenie cez GitHub a Vercel

1. Ulož súbory vrátane `package-lock.json` a `vercel.json` do repozitára na GitHube.
2. Vo Verceli zvoľ **Add New → Project**, pripoj GitHub a importuj repozitár. Pre toto osobné žrebovanie vyber bezplatný plán Hobby.
3. Nastav koreň projektu na priečinok s `package.json` a verziu Node.js na **24.x**. Konfigurácia vyberie Vite, spustí `npm test && npm run build` a zverejní `dist`. Premenné prostredia ani databázu nepotrebuješ.
4. Klikni na **Deploy**. Aktualizáciu nasaď na pôvodnú produkčnú doménu, ktorú obsahujú rozoslané odkazy.

Podrobnosti o integrácii sú v [dokumentácii Vite na Verceli](https://vercel.com/docs/frameworks/frontend/vite).
