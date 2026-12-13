# Y12 SWE Assesment Task 1 - Documentation / Notetaking

## Table of Contents

- [1. Installation Instructions](#1-installation-instructions)
- [2. Task Requirements](#2-task-requirements)
- [3. Database Research / Planning](#3-database-research--planning)
  - [3.1 One to Many & Many to Many Relationships](#31-one-to-many--many-to-many-relationships)
  - [3.2 The 'cards' Table (Offline Strategy)](#32-the-cards-table)
  - [3.3 24/11/26 - DB Update/Development](#33-241126---db-updatedevelopment)
  - [3.4 5/12/26 - My project's funky differences](#34-51226---my-projects-funky-differences)
  - [3.5 Database Diagram](#35-database-diagram)
  - [3.6 Query Planning (IPO Table)](#36-query-planning-ipo-table)
- [4. User Testing](#4-user-testing)
  - [4.1 What is a Test Plan?](#41-what-is-a-test-plan)
    - [4.1.1 Scope](#411-scope)
    - [4.1.2 Assumptions](#412-assumptions)
    - [4.1.3 Environment + Tools](#413-environment--tools)
    - [4.1.4 High-level test scenarios](#414-high-level-test-scenarios)
    - [4.1.5 Exit Criteria](#415-exit-criteria)
    - [4.1.6 Risks + Mitigation](#416-risks--mitigation)
  - [4.2 My Test Plan](#42-my-test-plan)
  - [4.3 UX Testing](#43-ux-testing)
  - [4.4 Accessibility / Inclusivity Testing](#44-accessibility--inclusivity-testing)
  - [4.5 Volume Testing](#45-volume-testing)
  - [4.6 Functional Testing](#46-functional-testing)
  - [4.7 Results and Remediation](#47-results-and-remediation)
- [5. Storyboard](#5-storyboard)
- [6. Bibliography](#6-bibliography)

## 1. Installation Instructions

**You will need [Node.js](https://nodejs.org) version 20 or newer.** Thats, uh, about it, the catalogue of 21,432 cards should ship with the repository.

```bash
git clone https://github.com/saVmc/pokepository.git
cd pokepository
npm install
npm run build
npm start
```

Then open **http://localhost:5000** in your browser! Run every command from the repository root please.

It is reccomended you make a new account. Follow the user flow of the site, make an account, and try adding cards to binders.

**If port 5000 is already in use**, you can start it on another port instead by running

```bash
PORT=5050 npm start
```

Alternatively, you can visit [Pokepository on Render](pokepository.onrender.com/) and try it all there. Note there may be a spin-up time, and please do not input sensitive information. crypto.js will do its best to hash it, but I am not liable for any breaches or lost data.

**To install it as an app**, open the site in Chrome or Edge and use the install icon in the address bar. This is how to test any offline functionality described in later sections (such as 4.0)

If you run into any issues don't hesitate to contact me :]

## 2. Task requirements

<!-- markdownlint-disable MD033 -->

| Step                                                                                                          | What I need to do                                                                                                                                                                                                                                                                                | Done? | Where to find evidence                                                                                                                  |
| :------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Set up your development environment**                                                                       | Install the required VSCode extensions                                                                                                                                                                                                                                                           | ✅    | take my word!                                                                                                                           |
|                                                                                                               | 1. Install Node.js                                                                                                                                                                                                                                                                               | ✅    | [package.json](package.json) - Node/Express project manifest                                                                            |
|                                                                                                               | 2. Install SQLite3                                                                                                                                                                                                                                                                               | ✅    | [package.json](package.json) - `sqlite3`                                                                                                |
|                                                                                                               | 3. Create a text file listing the core folders for the task                                                                                                                                                                                                                                      | ✅    | [folders.txt](folders.txt)                                                                                                              |
|                                                                                                               | 4. Create a text file listing the core files for the task                                                                                                                                                                                                                                        | ✅    | [files.txt](files.txt)                                                                                                                  |
|                                                                                                               | 5. Write and execute BASH scripts to routinely generate all your files and folders<br>_Note: record the files being generated routinely in a video using OBS or similar_                                                                                                                         | ❌    | **Not completed** - no BASH scripts are written, no OBS recordings made, however discussed with teacher early on and it was deemed okay |
| **Set up the database**                                                                                       | Plan and design each of the tables required within the database. For each table, create fields, consider meaningful field names, and appropriate data types<br>_Note: all SQL queries made in your SQL file should be documented by commenting them out progressively, so they are all recorded_ | ✅    | [database/schema.sql](database/schema.sql) and [3. Database Research / Planning](#3-database-research--planning)                        |
| **Construct the front-end JSON file**<br>**Code the look of the front end**<br>**Code initial functionality** | Write a JavaScript algorithm that converts an SQL query into a JSON file and puts it to the front end                                                                                                                                                                                            | ✅    | [server/index.js](server/index.js) the 15 API endpoints that query the SQLite and return JSON                                           |
|                                                                                                               | Create a wireframe or storyboard for the pages that will be present in the system                                                                                                                                                                                                                | ✅    | [5. Storyboard](#5-storyboard)                                                                                                          |
|                                                                                                               | Create HTML and CSS files                                                                                                                                                                                                                                                                        | ✅    | [client/src](client/src) all the beautiful React components and their CSS                                                               |
|                                                                                                               | Insert data to your database                                                                                                                                                                                                                                                                     | ✅    | [scripts/seed-database.js](scripts/seed-database.js) - from the TCGDex API. You can check data_source as well once it's been populated  |
|                                                                                                               | Query your database to confirm the data is present                                                                                                                                                                                                                                               | ✅    | [database/my_queries.sql](database/my_queries.sql)                                                                                      |
| **Plan query options**                                                                                        | Create an algorithm/IPO table, outlining the different queries that will make accessing and updating your PWA more user-friendly                                                                                                                                                                 | ✅    | [3.6 Query Planning (IPO Table)](#36-query-planning-ipo-table)                                                                          |
| **Code remaining functionality**                                                                              | Using an agile development approach, build out the PWA user interface and functionality                                                                                                                                                                                                          | ✅    | Commit history on `main`                                                                                                                |
| **Implement progressive web app architecture**                                                                | 1. Add icon sets                                                                                                                                                                                                                                                                                 | ✅    | [client/public/icons](client/public/icons) and [manifest.json](client/public/manifest.json)                                             |
|                                                                                                               | 2. Configure services                                                                                                                                                                                                                                                                            | ✅    | [vite.config.mjs](vite.config.mjs) with the service worker, and some precache stuff - from the vite-pwa plugin                          |
| **Test**                                                                                                      | 1. Prepare and complete 'User accessibility testing' document with test scenarios                                                                                                                                                                                                                | ✅    | [4. User Testing](#4-user-testing) - full test plan and nine executed scenarios                                                         |
|                                                                                                               | 2. Tools that can be used to support testing: W3C, Google Lighthouse                                                                                                                                                                                                                             | ✅    | [4.4 Accessibility / Inclusivity Testing](#44-accessibility--inclusivity-testing) - W3C and Lighthouse results                          |
| **Project Documentation**                                                                                     | Process diary / logbook                                                                                                                                                                                                                                                                          | ✅    | This README + commits                                                                                                                   |
|                                                                                                               | Storyboard                                                                                                                                                                                                                                                                                       | ✅    | [5. Storyboard](#5-storyboard)                                                                                                          |
|                                                                                                               | Directory structure                                                                                                                                                                                                                                                                              | ✅    | [files.txt](files.txt) and [folders.txt](folders.txt)                                                                                   |
|                                                                                                               | User tests                                                                                                                                                                                                                                                                                       | ✅    | [4. User Testing](#4-user-testing) - UX, accessibility, volume and functional                                                           |
|                                                                                                               | Query examples and sample outputs                                                                                                                                                                                                                                                                | ✅    | [database/my_queries.sql](database/my_queries.sql)                                                                                      |
|                                                                                                               | Database map                                                                                                                                                                                                                                                                                     | ✅    | [Database Diagram](#35-database-diagram)                                                                                                |

## 3. Database Research / Planning

For this project, I learnt that a relational database, such as SQL cannot store a list of cards inside a cell. I’m sure I learnt it before but re-learning it required me to subsequently re-think my database design. This idea of what a database should and shouldn't have is called **_First Normal Form_** (1NF) and it is a fundamental principle in the designing of databases, ensuring that a database table is structured clearly so that data can be queried and managed without ambiguity. These requirements include:

- Atomic (Indivisible) Values, meaning each cell in the table must hold a single, indivisible value, meaning **no lists**, **arrays**, or **comma-separated values** inside a single column. ← note the bold values, what I evidently forgot
- You cannot have multiple columns representing the same type of data (e.g., Phone1, Phone2, Phone3). Instead, items that repeat are moved into a separate child table.
- All data values within a specific column must belong to the same data type. Self-explanatory really but a nominalisation requirement nonetheless
- Every column in the table must have a distinct name
- Every record/row must be unique and identifiable, typically via a primary key

### 3.1 One to Many & Many to Many Relationships

For my Pokemon collection tracker, I looked at two types of DB relationships commonly discussed in the functions topic of Mathematics, being One to Many and Many to Many.

**One to Many** is the fact users can have multiple binders, so the child must store the parent’s ID.

```sql
users:   id, username, email, password_hash
binders: binder_id, user_id →users.id, name, colour, symbol
```

Therefore, the ‘Array’ I wanted to include in the main list is irrelevant as it is directly linked to the Binders table using the foreign key of the User ID. Hence to get someone’s binders you only have to query

```sql
WHERE user_id = ?
```

**Many to Many** is how a binder, of which users can have _multiple_ of, can have _multiple_ cards from a variety of sets in each binder. However, one card can sit in many binders, as users can own multiple copies of one, thus the relationship has to go both ways cleanly. I can do this with a third table:

```sql
binder_cards: binder_id →binders, card_id →cards, quantity, condition, notes, added_at
```

While ideating, another issue arose in terms of the key functionality required for this task, being offline functionality. When disconnected, the user cannot make any API pulls to retrieve their card data, nor can they lookup and add new cards. Another (larger) table can help to stop this, being a ‘cards’ table.

### 3.2 The ‘cards’ table

Apart from the obvious driver for this being offline functionality, it’s also _required_ for what I want to do for this project. SQL can only query what's in SQLite, so things like filtering by rarity, sorting by HP, joining to a binder, grouping by set and more: none of those are even possible without downloading everything first from an API and doing the work in JavaScript, which is counter-intuitive if the app were to be purely online functional. So instead, the API is used purely as a build-time data source to populate and update my tables, and not used as APIs typically are as a runtime dependency, which thankfully makes offline functionality pretty much seamless aside from. Not sure if it's worth mentioning, but this also reduces the requests required across an average user’s experience :)

```sql
cards: card_id (PK, TEXT), set_id →sets.set_id, name, local_id,
       rarity, hp, illustrator, image_stem,
       market_price, price_currency, price_updated
```

Importantly to note in this table, is card_id is **not** a primary key, but rather a unique set identifier established by TCGdex plus the card’s name. TCGdex gives an id like `swsh7-215` and `base1-4`, so there is no point adding a new key to a system that already has one. In this way, also, every row traces back to the API, and re-running the main seed script updates the existing rows. Solving a problem I didn’t even know existed until doing this 😀

### 3.3 24/11/26 - DB Update/Development

As I progress in my database ideation, I found I needed more tables than I intended. As you can see above, I planned four being `[ users, binders, binder_cards, cards]` but I found I ended up needing 8... I didn't account for the fact that as soon as you start pulling real data in from the api, the format of the data that is sent forces you to accomodate it, whether you planned for it or not. Alas, this is all part of the design process we know and love as part of this subject, and was nothing I didn't think I could overcome again.

**Sets and Series**
A card has to belong to a set, and a set also has to belong to an era. I originally had set_id in the cards table existing and doing nothing, because I hadn't actually made the thing it was supposed to point to yet, oopsies. The problem with leaving it that way is that every single card row would have to repeat the set's name, logo, symbol and release date, and with 21,432 ish cards it would mean the same handful of values would be written out thousands of thousands of times. In this way, if a set logo URL ever changed I'd have to update every single row that has it instead of one.

This is Second and Third Normal Form, which is the pretty obvious numerical next step after the 1NF I wrote about above. I don't really understand it fully at the time of writing, but the rule roughly states that an attribute should belong on the thing it actually describes. Going by this logic, a logo is the logo of a set, not a card, so it should lives on the set, not the card! It's the same thing again one level up, with a release year describing the era (at least according to the API), meaning series deserves its own special table too.

```sql
series: serie_id (PK, TEXT), name, logo
sets: set_id (PK, TEXT), serie_id →series.serie_id, name, logo, symbol,
      release_date, card_count_official, card_count_total
```

**card_types**
_this is embarrassing..._

I wrote an entire section above about how a relational database like SQL can't store a list, or multiple values in a cell, before then promptly trying to give the cards table a types column. Normally, that would be fine, but some stupid cards can be dual-type, so types is a list, and I made the same mistake I had documented. I only noticed it when I tried to populate some data, the Darkrai and Cresselia LEGEND card from 30th and it's original set, and Beedrill δ from Delta Species, for example, both have two types, and there just isn't a this-project-centric-feasable way to fit two values in one cell.

So types go in another child table, keyed by both columns together (so the same type can't be added to a card twice)

```sql
card_types: card_id →cards.card_id, type (composite PK)
```

I mean, a subject of problem solving right? I now know the importance of checking the 123NF things all the way through, something you have to recheck every time you add a new column. Those violations won't fix themselves, heh

**card_dex**
Essentially the same problem. I feel less stupid fixing this one because I realised it after the above. Similar to types, some cards (tag teams especially) reference more than one Pokédex number, given by the TCGdex API, so dex_id would then need to be a list too, so it gets the same treatment~☆. I've designed and created this table but am yet to populate it. Filling it is a job for later me, a sweep of all 1025 Pokédex numbers.

My first run reported 32,146 rarity values written across 21,432 cards, which is impossible...! you can't write more values than you have rows unless something is being written twice. But annoyingly it turns out TCGdex matches rarity as a case-insensitive substring, so pulling for rarity=Rare also returns every "Hyper rare", "Illustration rare" and "Ultra Rare", because they all contain the letters "rare"........... >:C
The fix was to apply the longest, most specific rarity names first and add a guard so a shorter name can't overwrite a value that's already been set:

```sql
UPDATE cards SET rarity = ? WHERE card_id = ? AND rarity IS NULL;
```

After that it reported exactly 21,432 writes for 21,432 cards, yipeee.

### 3.4 5/12/26 - My project's funky differences

The Tempelate (get it??) is built around plain HTML, CSS and JavaScript living in a public/ folder that the Node server hands straight to the browser. I'd already decided to use React with Vite pretty early on which doesn't work that way, in mine the React source has to be built into plain files before a browser can read it.  
So for a while I had two funky front ends sitting in the same repository's public/, and my own client/. Every time I changed something I had to stop and think about which of the two I was actually looking at, which is a silly problem to give yourself, and was happily deemed silly by my classmates at all my frustrated exclaimations.

I've since FINALLY collapsed them into one, and all my front-end source lives in client/, then Vite builds it into client/dist, and server/index.js serves that build and the database API on the same port. Noice

Do note the location of my database table queries is in schema.sql and my queries for sorting, finding etc are in my_queries.sql. The reason they're split is due to my complicated DB seeding. Essentially, schema.sql has to be runnable by my seed script, so it can only contain statements that execute, whereas my_queries.sql is the progressive log the notification wants, where every query is recorded with its purpose and the result it returned. :D

### 3.5 Database Diagram

![Database Diagram](database/DBdiagram.png)

### 3.6 Query Planning (IPO Table)

I noticed the IPO table as a requirement in the notification, so will discuss my ideas from before building the API. I had kind of worked out what each query needed to input, process, and output. Writing it this way is much better than code; I can spot problems, and I can do it without fully knowing how to code what I want to yet!
| Query | Input | Process | Output |
| :--- | :--- | :--- | :--- |
| **Search cards** | Search term, plus optional filters for type, rarity, era, stage and HP etc. | Makes a WHERE statement from whichever filters were supplied, then joins `cards` to `sets` to `series` so the set and era names come back with each card, then gathers each card's types into one field (due to dual types) | A page with cards and their set and era, plus the total number of matches. |
| **Get one card** | A card ID. | Looks the card up by its primary key and joins its set and series so the card page can show where it came from. | Every field needed for the card detail page, or a 404 if that ID does not exist. |
| **Create an account** | Username and password | Checks the username is 3 to 20 letters, numbers or underscores and that the password is at least 8 characters, hashes the password, then makes a new row in the user table. The UNIQUE on `username` means there can only be ONE. | The new user, or a 400 saying what failed, or a 409 if the username is taken. |
| **Log in** | Username and password | Finds the user by username and compares the password against the hash. | A signed in session, or a 401 if the values are wrong. |
| **Create a binder** | Binder name, colour, symbol, and the signed-in user's ID | Creares a fresh binder owned by that user. | The new binder's ID and details so the page can show it. |
| **Open a binder** | A binder ID and the signed-in user's ID. | Gets the binder only if it belongs to that user, then joins `binder_cards` to `cards` to get every card inside it with its quantity and condition. | The binder's details and all of its cards, or a 404 if it is not theirs. |
| **Add a card to a binder** | Binder ID, card ID, condition, and the signed-in user's ID. | Inserts only if the binder belongs to that user and the card exists, both checked inside the SQL itself. | Something signaling that the card was added, or a 400 if something was missin. |
| **Remove a card** | Binder ID, card ID, condition, and the signed-in user's ID. | Deletes the row if the binder belongs to that user. | Something to confirm something was removed |
| **Collection statistics** | user ID | Counts the user's total cards, unique cards and binders, then groups their cards by type and by set | The stats shown on the home page summary. |

## 4. User Testing

As per the notification, in this task we must `"prepare and complete"` some user testing. While the attached link on Classroom covers accessibility testing, testing is a multi-faceted process that must cover a range of website areas, spanning from Accessibility, as well as UX, volume testing, and obviously functional testing. Going by the 'prepare' and 'complete' elements of the notification, this is a two step process, being first designing the tests with some comments on estimated results, and then conducting the tests and actually fixing any issues that arise.
I did also want to comment on the fact that the website linked ([The Ultimate Guide to Accessibility Testing](https://info.usablenet.com/accessibility-testing)), while it doesn't cover all the aspects of testing, does have some methods which may help during this process, being automated, manual code review, UX review and user testing. The site also seems to be more focused to businesses, directly quoting `"Buy-in from senior management is crucial for accessibility testing to be truly effective."`. Regardless, that's besides the point, it does make some very important points that helped me in this process. Notably, it clarifies the difference of Accessibility and Usability, accessibility is adhering to a standard (in this case, WCAG), while usability is the quality of the experience of the user. That's why I've intentioanlly made 4.3 and 4.4 separate sections in this test, an app can pass every WCAG criterion and still be confusing and convoluted for a poor user. This concept helped me create meaningful tests that are relevant to my website, and also relevant to what a user actually cares about when using it :) Another thing I wanted to mention, testing is an ongoing process throughout this project. This was another key point mentioned by the guide, and inadvertently, we've all been considering this throughout the project, constantly testing our apps during development to make sure features work and intergrate as intended. This section, however, focuses on the synchronic testing that I conducted after most of my development.

### 4.1 What is a Test Plan?

A _Test Plan_ is the strategy to test, answering what you're testing, why you are testing those things, how you'll do the testing, in what order, and what counts as success. Following some PWA testing guides I referenced on Youtube ([Testing Strategies for Progressive Web Apps (PWAs)](https://youtu.be/hfgDELQXdpM)) ([One-Page Test Plan: Write Your Plan in Minutes](https://youtu.be/BYN6AFhR4GE)), a testing plan requires a few elements, importantly:

- Scope / Introduction
  - Description
  - In Scope
  - Out of Scope
- Assumptions
- Strategies
  - Environment + Tools
  - High-level Test scenarios
- Criteria for completion (Exit Criteria)
- Risks / Mitigation

These Test Plans are often compiled into a formal looking Word doc or seperate MD file, however for simplicity's sake I will simply include one inline in this file. For now, I'll briefly go over each step in detail, before including a formal Test Plan of my own.

#### 4.1.1 Scope

To put it simply, in the scale of a project like this, the Scope is the admission that you cannot test everything, so it's deciding what to, and what not to, test thoroughly. For example, on my site I have 11 routes in App.jsx and 15 API endpoints in index.js, testing all of them across the 4 categories is much more work than I have the time for, so the scope is deciding where to put the effort into testing. Deciding where it goes requires **risk-based prioritisation**, and a risk in this context is how likely a thing is to break and how much damage it does when it breaks. In an actual application setting, this is more imporant that it seems, as the damage caused from something breaking can be severe when you are using real user data. Anyway, for this case, let's not get ahead of ourselves. In my test plan, it will simply describe what the app is, what is being tested, and what isn't being tested :]

#### 4.1.2 Assumptions

Assumptions are conditions you're treating as true without checking them. The results are only valid while these conditions hold, so they are very important to mention when it comes it interpretating the results.

#### 4.1.3 Environment + Tools

Environment and Tools are where the testing will happen, and what I'll use to do it. Environment means the browser, the device, which build of the app and where it's hosted. It matters because the same test can give different results in different environments.

#### 4.1.4 High-level test scenarios

A high-level test scenario is a one-line statement of something the app should be able to do, written in plain user terms. It says what you'll check and what counts as working, leaving the how (the exact clicks, data and results) to the detailed test cases later. They seem very similar to the functional/nonfunctional requirements and test cases done in previous projects in this subject, so it comes slightly as second nature now :)
While not all test plan guides included this, it seemed increasingly relevant for my project mainly as the one test plan will need to cover all 4 aspects we are testing. In this way, test scarios specific to my 4 test areas can be created to make sure every area is covered. I can format them nicely in a table in the plan, giving each scenario an ID, see below!

| Scenario ID    | Testing Type  | Description / Expected Result |
| :------------- | :------------ | :---------------------------- |
| **TS_FUNC_01** | Functional    |                               |
| **TS_FUNC_02** | Functional    |                               |
| **TS_VOL_01**  | Volume        |                               |
| **TS_VOL_02**  | Volume        |                               |
| **TS_UX_01**   | UX            |                               |
| **TS_UX_02**   | UX            |                               |
| **TS_A11Y_01** | Accessibility |                               |
| **TS_A11Y_02** | Accessibility |                               |

_note! `A11Y` is a commonly used numeronym for Accessibility in software development :D_

#### 4.1.5 Exit Criteria

Exit criteria are the conditions that have to be met before you can call the testing finished. They describe the state of the test in entirety, meaning every planned scenario run, every failure fixed or documented, rather than whether any single test passed. Not all tests will pass with flying colours first time, so it is imperative that testing finishes when all areas scenarios have been run, and not when they all pass!

#### 4.1.6 Risks + Mitigation

Risks are the things that could stop you completing the testing as planned such as running out of time, a tool not working, nobody available to be your UX tester, and the mitigation is what you'd do about each one if it happened. Note these are risks to _testing_ and not bugs in the app itself, which is the opposite sense to how I used "risk" in the Scope section.

Now all the sections have been discussed, without further ado, here is my test plan!

### 4.2 My Test Plan

- **Project:** Pokepository, a PWA designed to store and organize your Pokemon TCG collection online, whilst still working offline. Built with a React + Vite frontend, and a Node/Express + SQlite backend. Deployed both locally and on Render.com
- **Author:** saVmc
- **Date:** 13/12/2026
- **Version:** _1.0_

#### Scope

**Description**
Pokepository lets a user browse a catalogue of Pokemon TCG cards and organise the ones they own into binders, or wishlists. This plan covers the testing carried out after the main build was finished for this project, across the four categories the task requires as per the notification, being functional, volume, UX and accessibility. Sections 1-3 of the README.md cover what the app is and how the database is structured; this section aims to cover whether it works.

**In Scope**

- The core user journey of account creation, catalogue browsing, opening a binder and adding/removing cards
- All 4 test categories isted above
- The app both in browser form and installed PWA form
- The SQLite database and it's populated data load of approx 21,400 cards

**Out of Scope**

- **Non-Chromium browsers** (such as WebKit based or Gecko), due to Lighthouse's nature only running in Chromium-based systems
- **Cross-device variation**, the mobile tests will only be conducted on one device with fixed dimensions, so results may not generalise to other screen sizes or OS versions
- **Concurrent User Load**, one Render instance and one tester will be used, so therefore "volume" here means the volume of data and not users simultaneously
- **The TCGdex API itself** - which is a third party service I do not have control over, so I'm only testing how the app handles it
- **Security / Penetration testing** not required by the task :(

#### Assumptions

- **A1** - Desktop testing runs on Windows 11 in Chrome, mobile testing also runs on Chrome on a physical phone. Other devices and browsers are left unverified
- **A2** - All measurements use the production build (`npm run build` and then `npm start`) and not the dev server. This is to ensure only relevant modules are bundled and only important numbers / stats are reported
- **A3** - Render's free tier sleeps after 15 minutes of inactivity. All timings recorded should assume either `localhost:` or an already warm instance. All cold starts add roughly 30 seconds and will not be included
- **A4** - One tester with one instance of the web app, so as stated before, no concurrency will be measured.
- **A5** - I am not a daily user of screen-reading features, so all my Narrator findings should be taken as not authoritive, I am simply reporting what I notice.

#### Environment + Tools

**Environment**

- **Desktop:** Windows 11, Google Chrome (version will be recorded)
- **Mobile:** Samsung ZFlip 8 running Android 17 and OneUI 9.0, on Chrome
- **Build:** my latest Vite production build, served by Express on port 5000
- **Hosting:** `localhost` for Lighthouse and DevTools, the Render deployment for the W3C tools and for all mobile testing, since the phone cannot reach a localhost address
- **Standard:** accessibility standards will be tested against **WCAG 2.1 Level AA** (which I will explain later in 4.4)

**Tools**

- **Google Lighthouse**
  - **Use**: scores Performance, Accessibility, Best Practices and SEO.
  - **Limits**: the audit it runs to check accessibility only covers a small portion of a larger ruleset, and the 'additional items to manually check' things do not affect the score. It also no longer has a PWA category, as of 2024, which limits the testing specific to my project.
- **Chrome DevTools' Application menu**
  - **Use**: allows you to inspect the manifest, service worker and cache storage
  - **Limits**: does not give an evaulated score, just allows you to see
- **Chrome DevTools' device emulation**
  - **Use**: allows you to test the site at multiple different widths (540, 560, 640, 620 etc px)
  - **Limits**: emulates a viewpoint, which is useful, but is not a device so you must confirm your findings on real hardware before you can record your data validly.
- **Physical mobile device**
  - **Use**: Allows for real touch inputs from an actual user, with real network conditions and the ability to test the install flow of the PWA, which is extremely valuable.
  - **Limits**: it is a single device (unfortunately the only Android device I can obtain for testing) so it can only prove my app works there and not everywhere.
- **W3C Markup Validator**
  - **Use:** confirms the HTML parses correctly
  - **Limits:** valid HTML is one thing, accessible HTML requires something else to confirm
- **W3C Internationalization Checker**
  - **Use:** checks the language and encoding declerations. We looked at in class so I know how to use it and what it outputs
  - **Limits:** comparitevly a narrow scope compared to some other tools, and it needs a public URL so hosting on Render is imperative.
- **Windows Narrator**
  - **Use:** reveals what on the page can actually be announced
  - **Limits:** see A5 in assumptions above
- **Keyboard-only navigation** - no tool is required

#### High-level Test Scenarios

| Scenario ID    | Testing Type  | Description / Expected Result                                                                                                                                                                                                           |
| :------------- | :------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TS_UX_01**   | UX            | At the narrowest breakpoint for my project (540px, i believe) the layout should hold with no horizontal scrolling and no overlapping elements causing some functionality unusable.                                                      |
| **TS_UX_02**   | UX            | A first time user completes sign-up, creates a binder and adds a card without needing to be told how                                                                                                                                    |
| **TS_A11Y_01** | Accessibility | Every interactive control in the 'add-card' process is reachable with Tab and Enter. The narrator also follows each tabbed element and reads it accordingly.                                                                            |
| **TS_A11Y_02** | Accessibility | Every card image has a meaningful alt text, with no filenames or empty strings                                                                                                                                                          |
| **TS_A11Y_03** | Accessibility | Every main page (home browse, card page) passes W3C Markup Validation AND the internationalisation checker with no errors, as broken HTML can impact how a assistive reader views the page and pronounce content in the right language. |
| **TS_VOL_01**  | Volume        | The Browse page renders against the full 21,432 card catalogue without freezing, dropping frames or causing a noticable impact on performance                                                                                           |
| **TS_VOL_02**  | Volume        | A search that matches 230 cards only displays 60 with its results capped.                                                                                                                                                               |
| **TS_FUNC_01** | Functional    | A new user can create an account with a username and password .                                                                                                                                                                         |
| **TS_FUNC_02** | Functional    | A card added to a binder with a chosen conditions is still there after a full page reload, and the DevTools panel shows an actual service worker with a valid manifest and populated cache.                                             |

#### Exit Criteria

- **E1**: all 9 scenarios abovve have been excecuted and recorded regardless of if they passed or failed
- **E2**: No unresolved WCAG Level A faliures remain. As mentioned above, the site will be assessed againsted AA principles, however priority will be given to ensuring there are no A faliures. One A faliure deems the AA claim invalid thusly. _read more about the A/AA/AAA principles in 4.4!_
- **E3**: Every faliure is either fixed + retested, or documented with its cause and why it was not fixed.
- **E4:** No database query exceeds 200ms with the full 21,432 catalogue loaded.

#### Risks + Mitigation

- **R1** Running out of time before the due date
  - **Likelyhood:** Medium
  - **Impact:** High
  - **Mitigation:** I will be running the functional and volume testing first, since neither needs a tool or another person, so the categories most at risk of being cut are the ones already done.
- **R2** No UX tester available
  - **Likelyhood:** Low
  - **Impact:** Medium
  - **Mitigation:** This is the only category that requires someone else, so I will ask early. If all else fails, I will resort to a self-runthrough however given the term is almost over and I have a family with ample free time, I do not percieve finding a tester as a high-priority challenge.
- **R3** Render behaves differently from `localhost`
  - **Likelyhood:** High
  - **Impact:** Low
  - **Mitigation:** I will record wghich environment under which conditions produced which result, and I'll make sure that Render is warmed so no timed test is inaccurate.
- **R4** A tool is unavailable or changes behaviour mid-testing
  - **Likelyhood:** Low
  - **Impact:** Medium
  - **Mitigation:** I will make sure to record the tool version used with the results so it reflects any changes in the results

### 4.3 UX Testing

**TS_UX_01: The layout holds at the narrowest breakpoint**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | I went to the production build on `localhost:5000` and used Chrome DevTools' device toolbar set to a responsive width of exactly 540px, which is the narrowest breakpoint in my CSS. For each route I read `document.documentElement.scrollWidth` from the console and compared it to `clientWidth`. If the scroll width is larger than the client width, that means the page can be dragged sideways, which very clearly shows the faliure that this scenario tests. I then listed every element whose right edge fell outside the viewport, and finally looked at a full-page screenshot of each route to check for overlapping or colliding elements. No numeric measurements can really detect that. |
| **Result** | I tested all four routes, being `/`, `/welcome`, `/browse` and `/set/base1`. All four returned a `scrollWidth` of exactly 540, which thankfully was identical to the width of the viewport, so no route scrolled horizontally. The element counts were varied, with 8 elements past the boundary on `/`, 24 on `/welcome`, and 1 each on `/browse` and `/set/base1`. Every one of those was either an SVG `<text>`/`<tspan>` or a `<canvas>`, all inside containers that clip their contents. However, the screenshots showed overlapping elements on most routes, notably all with the specular button. Not sure why this exactly is but I assume there is a connection!                                |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Notes**  | While all the viewport tests proved the content was properly overflowing, there were some obvious overlaps as mentioned above. However, they did not affect functionality enough to render this test a faliure, so it got by with a pass.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

![TS_UX_01 tested on the root route](working-public/readme-resources/TS_UX_01-Root.jpg)

_The root route at 540px. The Dimensions at the top left reads `540 × 807`, then the first console table shows `viewport` and `scrollWidth` both at 540 with `horizontalScroll: false`. The second table lists the 8 overflowing elements, all `text` and `tspan` belonging to the animated "Poképository" heading, reaching as far as 807! However, do notice the visual overlap of the 'get started' button, almost hidden completely behind the carousel._

![TS_UX_01 tested on the welcome route](working-public/readme-resources/TS_UX_01-Welcome.jpg)

_The welcome route, which clearly output the highest number of overflow elements of the four routes at 24, reaching 1141px. Despite that, `scrollWidth` is still exactly 540 and `horizontalScroll` is still false. Note also that the heading renders in full within the frame and nothing overlaps._

![TS_UX_01 tested on the browse route](working-public/readme-resources/TS_UX_01-Browse.jpg)

_The browse route. Only one element overflows, the `specular-button__light` canvas at 542, which is two pixels past the boundary. The three-column Pokémon grid, the search field and the By Pokémon / By era toggle all sit inside the frame._

![TS_UX_01 tested on a set page](working-public/readme-resources/TS_UX_01-BaseSetjpg.jpg)

_The Base Set page, the same single `specular-button__light` canvas appears at the same 542, which essentially confirms now that it belongs to a shared component ._

**TS_UX_02 - A first-time user completes the main journey without any help**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Method** | The method is to give someone who has not seen the app before a single instruction, being to create an account and add a card to a binder, then watch without helping. What gets recorded is whether they finish, how long it takes, and where they pause or click something that turns out not to be what they wanted. For this, I enlisted the help of my sister, who happily volunteered to test this site flow without any prior knowledge of my site or how it functioned. |
| **Result** | She successfully completed the user account flow, created and named a binder and added some cards, taking approximately 50 seconds to complete the task. I noticed some slight confusion between the 'Add' feature inside the binders as opposed to the 'Quick Add' button, however she quickly found the correct way as both do it successfully, and finished the instruction.                                                                                                 |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Notes**  | This is the scenario identified in R2 as the only one depending on another person, however as I expected, it was not difficult to find a willing candidate to test :)                                                                                                                                                                                                                                                                                                           |

### 4.4 Accessibility / Inclusivity Testing

In my test plan I said accessibility would be measured against **WCAG 2.1 Level AA**, so before the results, here is what that means!

**WCAG** is the Web Content Accessibility Guidelines, published by the W3C, the same body behind the HTML and CSS specifications. In 2018 Version 2.1 was released and added seventeen criteria to version 2.0, mostly covering mobile and low vision, which were not major concerns when 2.0 was written in 2008.

The standard focuses on four principles, remembered as **POUR**. Content must be **Perceivable**, so users can take it in, **Operable**, so users can work the interface, which is where keyboard access plays its part. It must also be **Understandable**, so both the content and the behaviour should not surprise people. And it must be **Robust**, so it keeps working across browsers and, importantly, assistive technologies. Beneath those there are some guidelines, and beneath those AGAIN sit the **success criteria**, which are there to be judged true or false.

Each criterion carries one of three levels, being the A/AA/AAA levels:

- **Level A** 25 criteria. The minimum. Failing one usually means somebody cannot use the page at all.
- **Level AA** adds 13 more, for 38 total. This is the level almost every law and government standard reference, and is basically the 'gold standard' for web accessibility.
- **Level AAA** adds 24 more, for 62. The W3C state THEMSELVES that AAA is essentially not achievable for all content, so in no way is it a realistic target for me.

The levels are **cumulative**, as stated, so passing level AA means satisfying every Level A criterion as well as every AA one.
In Australia the **Disability Discrimination Act 1992** makes discrimination in the provision of services unlawful, and this has been accepted as extending to websites. The Australian Government's **Digital Service Standard** is more explicit than this, with criterion 9 actually requiring WCAG 2.1 Level AA. The guide linked on Classroom is American and cites sections that do not apply here, though it discusses the same standards generally.
Not sure if it's the spot to mention, but I did run some Lighthouse reports and my development site scored a perfect 100 for accessibility. The main reports on two big browsers are linked in the working-public/readme-resources if you want to have a look!
With that out the way, let's get on with the testing.

**TS_A11Y_01 - Every interactive control in the 'add-card' process is reachable with Tab and Enter. The narrator also follows each tabbed element and reads it accordingly.**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Method** | On the production build, I logged into a test user on the Home screen, and attempted to navigate the main website with Tab and tried pressing Enter to complete a user flow, creating a binder and adding a card. I would then note if this was achieveable, and importantly if the 'Tab' navigation highlight box would appear around each element as intented. I would also start the Windows Narrator, and listen to the cues.                 |
| **Result** | On the home page, all 14 / 14 elements had the focus bubble correctly. Additionally, I was completely able to log into my account, add a binder and some cards all while only using the tab and enter keys. However, the narrator often got caught up on moving elements, such as the carousel, despite consistently reading what was highlighted with Tab. That alone considers this a fail, from an accessability and screen-reader standpoint. |
| **Status** | **Fail... ❌**                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Notes**  | Not much to say, it passses as every control in the add-card process is both reachable and operable by keyboard, but the Narrator had issues. I personally do not know much about the Windows Narrator, but it was clearly caught up on anything that moved or had animations                                                                                                                                                                     |

**TS_A11Y_02 - Every card image has a meaningful alt text, with no filenames or empty strings**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                   |
| :--------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | Searched for every `<img>` tag across my components, excluding the vendored reactbits library since that is third-party code I did not write, and checked whether each had an `alt` attribute and what it was. Presence alone, aha, does not satisfy this scenario, which asks for _meaningful_ alt text, so I also thought about each value and whether it was helpful. |
| **Result** | There are 29 images across 16 components, and all 29 carry an `alt` attribute. 17 use `alt=""` (meaning it is purely decorative and ignored) and the remaining 12 hame alts based on data, such as `{card.name}`, `{set.name}` and `{era.name}`. None use a filename, and none are missing the attribute entirely, which is good!                                        |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                             |
| **Notes**  | An empty `alt=""` is not a failure, which surprised me at first. It is the correct way to mark an image as decorative so that a screen reader skips past it. the more you learn!                                                                                                                                                                                         |

**TS_A11Y_03 - Every page tested passes W3C Markup Validation & internationalisation checker with no errors.**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | My first attempt was to go straight to the W3C Markup Validator and plug in my render URL using "Validate by URI". This turned out to be the wrong approach, as the validator does not execute JavaScript, and my site is a single page application, so what the validator receives is useless. The method I used instead was to load each route in Chrome, open DevTools, right click the `<html>` element in the Elements panel and choose Copy → Copy outerHTML, then paste that into the validator's "Validate by direct input" box. That validates it correctly, so it's more relevant for this test. The internationalisation checker, however, is simpler and can simply be put in the URL checker.                                                                                                                   |
| **Result** | After running the code from the two pages through the validation websites, the internationalisation checker passed with a great clear score... however many errors and warnings were brought up by the W3C Markup Validator. Please see the attached screenshots below for the results.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Status** | **Fail... ❌**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Notes**  | Merging both W3C tools into one scenario turned out to be very useful from both a time persopective and a usefullnes one, because the same URL gives a useful result from one and a worthless one from the other. The Markup Validator does not execute JavaScript, and my site is a single page application, so giving it my URL means it gets the 937 byte nothingburger my server sends before React runs, the entire body of which is almost nothing. That validates cleanly and proves nothing, since it is not the markup any user ever sees. The Internationalization Checker, however, fetches exactly the same 937 bytes and gives a valid result, because `<html lang="en">` and `<meta charset="UTF-8" />` are both declared in the static `<head>` and are therefore present before any JavaScript runs. Huzzah! |

![W3C Markup Validation of the root route](working-public/readme-resources/Root-Validation-Errors.jpg)

_The root put through the W3C Markup Validator._

![W3C Internationalization Checker on the root route](working-public/readme-resources/Root-Inter-Report.jpg)

_The same route through the Internationalization Checker._

![W3C Markup Validation of the browse route](working-public/readme-resources/Browse-Validation-Errors.jpg)

_The browse route through the Markup Validator._

![W3C Internationalization Checker on the browse route](working-public/readme-resources/Browse-Inter-Report.jpg)

_The browse route through the Internationalization Checker._

### 4.5 Volume Testing

**TS_VOL_01 - The Browse page renders the full 21,432 card catalogue without freezing, dropping frames or causing a noticable impact on performance**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| :--------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | Everything here was measured with Chrome DevTools, using three of its panels. The **Network** panel gives the response time of each API call as the page loads, which covers the database query and the server work. The **Console** was used to count how much the page builds, with `document.querySelectorAll('*').length` to count the total nodes and `document.images.length` for images. The **Performance** panel was then used to record while scrolling, which reports the frame rate                                                                                                                                                                    |
| **Result** | The API responses are fast. Every fetch the page needs returned in under 200ms. The page itself loaded in 115ms, so that's not an issue. The console also showed expected nodes and all images listed once loaded. The performance tab was measured in Chrome Incognito to exclude my browser extensions, and over an 18.95 second recording while scrolling `/browse`, the breakdown was System 3,748ms, Scripting 1,026ms, Rendering 806ms and Painting 743ms, roughly 6.3 seconds of work in a 19 second window. The Frames track showed dropped frames only during the first half second as the page populated, then was fine for the remainder of the scroll. |
| **Status** | **Partial Pass 🤔**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Notes**  | Really depends on your definition of 'fast'. It loads fine, and it all loads eventually, but scrolling to the bottom of all the pokemon definitely is noticable, and impacts the performance. However, there are no exact frame skips or freezing, so it gets a pass in that part.                                                                                                                                                                                                                                                                                                                                                                                 |

![Chrome DevTools Performance recording of the browse route](working-public/readme-resources/Browse-Perf-Report.png)

_The Performance panel recording taken. I looked at the Frames track for dropped frames, the CPU strip along the top for any red long-task markers, and the Summary breakdown at the bottom._

![Network panel timings for the browse route](working-public/readme-resources/Browse-API-Fetch-Speed.jpg)

_The Network panel showing how long each request took._

![The full catalogue row count](working-public/readme-resources/Total-Catalogue-Count.jpg)

_Shows the two console commands I ran and mentioned above_

**TS_VOL_02 - A search that matches 230 cards only displays 60 with its results capped**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| :--------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | Searched for "pikachu" in the app with the Chrome DevTools **Network** panel open, then selected the `/api/search` request and read its Preview tab. The response itself reports both figures needed for this scenario, so no separate database query was required: a `total` field giving the number of matching cards in the database, and a `results` array giving the number actually sent. Comparing those two is what proves a limit is genuinely applied rather than the dataset simply being small. |
| **Result** | The response reported `total: 230`, `pageSize: 60`, `pages: 4` and a `results` array of exactly 60 items. So 230 cards match "pikachu" in the catalogue and 60 are returned per request. The response was 17.6KB and arrived in 17ms.                                                                                                                                                                                                                                                                       |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Notes**  | The scenario passes! Not much to say here :D                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

![The capped search response in the Network panel](working-public/readme-resources/TS_VOL_02.jpg)

_The `/api/search` response for "pikachu" in the Network panel Preview tab._

### 4.6 Functional Testing

**TS_FUNC_01 - A new user can create an account with a username and password**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | I played the role of a new user, and from the Render deployment, went through the account creating flow, picking a username and password.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Result** | The path works fine, the account is created and the session begins immediately, while every invalid input was rejected by the server with a clear reason why. A username of 2 characters, a username of 21 characters, a username containing a hyphen, a username containing a space, and an empty one all returned **400** with "Usernames are 3 to 20 letters, numbers or underscores". A 7 character password returned **400** with "Passwords need at least 8 characters". Attempting to register a username that already exists returned **409** with "That username is taken" That all works fine! |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Notes**  | The result I was most pleased with is that none of these rejections depend on the browser. In this way, the password rejection and similar checks should, in theory, be completely universal and would work the same on all browsers.                                                                                                                                                                                                                                                                                                                                                                    |

**TS_FUNC_02 - A card added to a binder with a chosen condition is still there after a full page reload, and the DevTools panel shows an actual service worker with a valid manifest and populated cache**

| Field      | Detail                                                                                                                                                                                                                                                                                                                                                                                     |
| :--------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Method** | Added a card to a binder with a chosen condition, then forced a hard reload with Ctrl+Shift+R to clear any cached state and confirm the card was written to the database. For the second half I opened the DevTools **Application** panel and checked 'Service Workers' for a sevice worker active, Manifest for the declared fields, and Cache Storage to see if anything was held there. |
| **Result** | The state persisted! The card was saved to the DB, and all the fields I was checking for were there. Manifest did not have much information about installing, which is to be expected in Incognito, however adequate information was there for me to confirm the manifest was being referenced fine.                                                                                       |
| **Status** | **Pass! ✅**                                                                                                                                                                                                                                                                                                                                                                               |
| **Notes**  | _(to be filled in)_                                                                                                                                                                                                                                                                                                                                                                        |

![Service worker registration and the persisted card](working-public/readme-resources/TS_FUNC_02.1.jpg)

_On the left, you can see the Bulbasaur entry that survived the reload with its conditions held, one Near Mint added on 9 December and one Damaged added on 14 December. On the right, the Application panel reports the service worker as `#0 activated and is running` against `sw.js`, with the install, wait and activate stages all completed._

![Cache storage usage in the Application panel](working-public/readme-resources/TS_FUNC_02.2.jpg)

_The Storage section, showing 1,446 MB used of a 2,207 MB quota, of which 1,445 MB is Cache storage. The cache is populated, which alone is what this scenario was checking._

### 4.7 Results and Remediation

#### Summary

| Scenario   | Category      | Status           |
| :--------- | :------------ | :--------------- |
| TS_UX_01   | UX            | **Pass**         |
| TS_UX_02   | UX            | **Pass**         |
| TS_A11Y_01 | Accessibility | **Fail**         |
| TS_A11Y_02 | Accessibility | **Pass**         |
| TS_A11Y_03 | Accessibility | **Fail**         |
| TS_VOL_01  | Volume        | **Partial pass** |
| TS_VOL_02  | Volume        | **Pass**         |
| TS_FUNC_01 | Functional    | **Pass**         |
| TS_FUNC_02 | Functional    | **Pass**         |

Six passes, two failures and one partial pass across nine scenarios. Pretty okay if I do say so myself!

#### Exit criteria

**E1 every scenario executed and recorded.** Satisfied. All nine ran and all nine are recorded above, including the two that failed. If what is above isn't adequate, I'm not sure what ever would be.

**E2 no unresolved Level A failures.** Not satisfied. See D1 and D3 below, both of which are Level A. This is the criterion I least wanted to breach, because a single Level A failure invalidates the Level AA claim I made in my test plan, no matter how much else passes. Oh well.

**E3 every failure fixed and retested, or documented with its cause.** Given where this testing sits in the project timeline, each defect below is documented with its cause and a potential fix, instead of actually fixing it myself. Not sure that's the kind of thing I can pull out the night before unfortunately!

**E4 no database query over 200ms with the full catalogue loaded.** Satisfied. The slowest response measured was 151ms for `/api/facets`, and since that includes the server work wrapped around the query, the query itself should be well inside the threshold.

#### Defects

**D1: Auto-moving content cannot be paused (TS_A11Y_01)**

The carousel is has `autoplay="step"` in `Hero.jsx` and `Welcome.jsx`, there is no option to stop it however. This is what broke the Narrator in my tests; funnily enough it's actually something in the **WCAG 2.1** under **criterion 2.2.2 Pause, Stop, Hide, Level A.** It states that all content moving automatically for more than five seconds must offer a way to pause, stop or hide it. Huh.
The best fix would be a pause button on the carousel. Any other solution, like 'pauseOnHover' which I seem to remember considering, does not help a keyboard or screen reader user so it is not sufficient alone.

**D2: HTML validation errors (TS_A11Y_03)**

These were errors reported by the W3C Markup Validator. See the screenshots in 4.4 for the full output.
This not working jepordizes the Robust principle of POUR, as broken markup can change how assistive technology interprets a page, though the Internationalization Checker passed fine.
The fix isn't something I can think of right now, its just reading of each error and tartgeting how to address it until there's none left.

#### Reflection

The pattern I found running through these results is that every super useful finding came from a manual test. That's the thing about Lighthouse! It scored my accessibility 100 while listing ten things it had not checked and only testing one route out of eleven. It reported twenty errors in a `robots.txt` file that does not exist? Also, the W3C Markup Validator would have thought my site was fine if I had given it the URL because it would have been validating just an empty HTML shell file of nothing. Hence, I've learnt the power of manual testing, test planning and the importance of testing when designing for the web, especially when it comes to accessibility and performance.

Thank you for reading my section 4.0, if you're here! It's been quite the fun ride :D

## 5. Storyboard

Before writing any of the (functional) front end I mocked the main screens up in Figma, which let me work out the layout and the flow between pages without thinkin about any code. The full set (including Home, Collection, Binder and the BinderCard popup) plus some bonus cheeky buttons is exported here:

**[View my Figma prototypes (5 page PDF)](working-public/readme-resources/FigmaPrototypes.pdf)**

In honesty, I knew quite a lot of the components I wanted to import and use while designing it. I had alreadu found HoloCard, MagicBento and the side pop up, so most of it survived more or less intact. Other things changed once real data was involved, but seeing as these storyboards helped create a good image of what I wanted, there wasn't too much variance from what I envisioned in my head.

## 6. Bibliography

### 6.1 Imported Components

Every notable component below was imported. Other components were sourced from Bootstrap or React docs or other online docs/libraries. Below are the significant ones used.

**From [React Bits](https://reactbits.dev)**

| Component                                                               | Where                                                                                       |
| :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| [Particles](https://reactbits.dev/backgrounds/particles)                | Background on most pages                                                                    |
| [Holo Card](https://reactbits.dev/components/holo-card)                 | The holographic card effect, later put into `cardFoil.js` so the shine could be fine tuned. |
| [Stroke Text](https://reactbits.dev/text-animations/stroke-text)        | Page titles                                                                                 |
| [Iridescence](https://reactbits.dev/backgrounds/iridescence)            | Masked background effect, anything purple and sparkly                                       |
| [Circular Carousel](https://reactbits.dev/components/circular-carousel) | The Pokemon carousel, used on two pages                                                     |
| [Specular Button](https://reactbits.dev/components/specular-button)     | The Quick Add button and other big actions                                                  |
| [Gooey Nav](https://reactbits.dev/components/gooey-nav)                 | The main nav                                                                                |
| [Folder](https://reactbits.dev/components/folder)                       | Binder graphic                                                                              |
| [Stepper](https://reactbits.dev/components/stepper)                     | The Welcome walkthrough for first-time users, any pop up UI with steps (quick add, add)     |
| [Border Glow](https://reactbits.dev/components/border-glow)             | Applied to random elements throughout                                                       |
| [Beams](https://reactbits.dev/backgrounds/beams)                        | Card page background, tinted from the card type. Looks sick, I know.                        |
| [Magic Bento](https://reactbits.dev/components/magic-bento)             | The home screen                                                                             |
| [Carousel](https://reactbits.dev/components/carousel)                   | Home screen, with Magic Bento                                                               |
| [Staggered Menu](https://reactbits.dev/components/staggered-menu)       | The card detail side panel                                                                  |
| [Spotlight Card](https://reactbits.dev/components/spotlight-card)       | Account creation screen                                                                     |

I also imported `GradientText` early on and removed it, replacing it with Iridescence which suited the logo and branding better.

**From [21st.dev](https://21st.dev)**

| Component                                                 | Where              |
| :-------------------------------------------------------- | :----------------- |
| [Banner](https://21st.dev/s/banner)                       | The offline notice |
| [Password Strength](https://21st.dev/s/password-strength) | Sign-up form       |
| [Card Pack](https://21st.dev/s/card-pack)                 | Account creation   |

**From [shadcn/ui](https://ui.shadcn.com)**

| Component                                                      | Where                                                |
| :------------------------------------------------------------- | :--------------------------------------------------- |
| [Breadcrumb](https://ui.shadcn.com/docs/components/breadcrumb) | Navigation trail through series, set and card pages. |

### 6.2 Important Tutorials, Guides, Documentation etc

**Setup and framework**

- [React Getting Started](https://www.w3schools.com/react/react_getstarted.asp), W3Schools
- [Getting Started with Vite](https://www.geeksforgeeks.org/javascript/getting-started-with-vite/), GeeksforGeeks
- [React & NodeJS Setup in 5 minutes](https://www.youtube.com/watch?v=hclz-Ymg9IY), YouTube
- [How to Set Up React + Vite Frontend with Node + Express Backend?](https://www.reddit.com/r/reactjs/comments/1jjfo1o/how_to_set_up_react_vite_frontend_with_node/), r/reactjs
- [Vue component reference demo](https://www.w3schools.com/vue/demo_ref_component_2.htm), W3Schools

**Database and authentication**

- [Express.js documentation](https://expressjs.com)
- [Up and Running with SQLite3 in a NodeJS API](https://youtu.be/_RtpUaBSie0), YouTube
- [React Login and User Authentication (with Node JS, Express JS and SQLite)](https://youtu.be/CBWtETJ0LUY), YouTube
- [Python + Flask - Setting up your database and registering a user with SQLite](https://youtu.be/gbTLL6htiPg), YouTube
- [Node.js Password Hashing with Crypto module](https://www.geeksforgeeks.org/node-js/node-js-password-hashing-crypto-module/), GeeksforGeeks

**Progressive web app**

- [Introduction to PWAs [1 of 17], PWA for Beginners](https://youtu.be/BByUknfLTuA), YouTube series
- [Vite PWA](https://vite-pwa-org.netlify.app/)
- [vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa), GitHub
- [How To Register a Service Worker With Vite and Rollup Without Plugins](https://dev.to/fedtti/how-to-register-a-service-worker-with-vite-and-rollup-without-plugins-3i71), DEV Community
- [Prefetching, prerendering, and service worker precaching](https://web.dev/learn/performance/prefetching-prerendering-precaching), web.dev

**Styling**

- [CSS scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations), MDN
- [CSS scrollbars styling](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scrollbars_styling), MDN
- [How To Create a Custom Scrollbar](https://www.w3schools.com/howto/howto_css_custom_scrollbar.asp), W3Schools

**Testing**

- [Testing Strategies for Progressive Web Apps (PWAs)](https://youtu.be/hfgDELQXdpM), YouTube
- [Create a test plan](https://openclassrooms.edu/en/courses/3523361-test-your-website-s-interface/6418906-create-a-test-plan), OpenClassrooms
- [One-Page Test Plan: Write Your Plan in Minutes](https://youtu.be/BYN6AFhR4GE), YouTube
- [The one page test plan](https://www.ministryoftesting.com/insights/the-one-page-test-plan), Ministry of Testing

### 6.3 Data Source

- [TCGdex API](https://tcgdex.dev) - every card, set and series in the catalogue was from here. It also helped me a lot with writing the requests and parsing the data appropriately through the documentation.
