# Secret Santa 2026

Slovenská vianočná aplikácia pre Lukáša, Ľuba, Justínu, Martinu, Kristínu, Daniela, Lenku a Mareka. React, TypeScript, Vite a Tailwind CSS vytvárajú statický web. Žrebovanie aj šifrovanie prebiehajú v prehliadači.

## Miestne spustenie

Použi Node.js 24 LTS a npm. V koreňovom priečinku spusti:

```sh
npm ci
npm run dev
```

Otvor lokálnu adresu vypísanú nástrojom Vite. Web Crypto funguje na localhost alebo cez HTTPS.

## Ako rozoslať darčeky

1. Otvor hlavnú adresu nasadenej aplikácie. Pri prvom otvorení sa automaticky pripraví jedno spoločné žrebovanie.
2. Pri každom mene stlač **Kopírovať odkaz** a pošli celý odkaz súkromne tejto osobe. Organizátor vidí osem mien a ovládanie odkazov. Priradenie sa v tomto prehľade nezobrazuje.
3. Účastník otvorí svoj odkaz a klikne na zabalený darček alebo na **Rozbaliť darček**. Po animácii sa zobrazí meno osoby, ktorú obdaruje.

Prehliadač organizátora si uchová mená a zašifrované odkazy v miestnom úložisku. Na ďalšie kopírovanie otvor hlavnú adresu v rovnakom prehliadači a profile. V inom profile alebo po vymazaní údajov vznikne nové žrebovanie. Odoslané odkazy fungujú samostatne.

**Nové žrebovanie** vyžaduje potvrdenie a vytvorí novú sadu odkazov. Pôvodné odkazy stále odhalia pôvodné mená. Po opakovanom žrebovaní preto rozpošli všetkých osem nových odkazov.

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
4. Klikni na **Deploy**. Na rozosielanie odkazov používaj hlavnú produkčnú HTTPS adresu projektu. Každý odkaz odkazuje na doménu, na ktorej si ho skopíroval.

Podrobnosti o integrácii sú v [dokumentácii Vite na Verceli](https://vercel.com/docs/frameworks/frontend/vite).
