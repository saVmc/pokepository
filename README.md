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

## 1. Installation Instructions

## 2. Task requirements

<!-- markdownlint-disable MD033 -->

| Step                                                                                                          | What I need to do                                                                                                                                                                                                                                                                                | Done? | Where to find evidence                   |
| :------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---- | :--------------------------------------- |
| **Set up your development environment**                                                                       | Install the required VSCode extensions                                                                                                                                                                                                                                                           | ✅    |                                          |
|                                                                                                               | 1. Install Node.js                                                                                                                                                                                                                                                                               | ✅    |                                          |
|                                                                                                               | 2. Install SQLite3                                                                                                                                                                                                                                                                               | ✅    |                                          |
|                                                                                                               | 3. Create a text file listing the core folders for the task                                                                                                                                                                                                                                      | ✅    |                                          |
|                                                                                                               | 4. Create a text file listing the core files for the task                                                                                                                                                                                                                                        | ✅    |                                          |
|                                                                                                               | 5. Write and execute BASH scripts to routinely generate all your files and folders<br>_Note: record the files being generated routinely in a video using OBS or similar_                                                                                                                         |       |                                          |
| **Set up the database**                                                                                       | Plan and design each of the tables required within the database. For each table, create fields, consider meaningful field names, and appropriate data types<br>_Note: all SQL queries made in your SQL file should be documented by commenting them out progressively, so they are all recorded_ | ✅    |                                          |
| **Construct the front-end JSON file**<br>**Code the look of the front end**<br>**Code initial functionality** | Write a JavaScript algorithm that converts an SQL query into a JSON file and puts it to the front end                                                                                                                                                                                            |       |                                          |
|                                                                                                               | Create a wireframe or storyboard for the pages that will be present in the system                                                                                                                                                                                                                |       |                                          |
|                                                                                                               | Create HTML and CSS files                                                                                                                                                                                                                                                                        |       |                                          |
|                                                                                                               | Insert data to your database                                                                                                                                                                                                                                                                     |       |                                          |
|                                                                                                               | Query your database to confirm the data is present                                                                                                                                                                                                                                               |       |                                          |
| **Plan query options**                                                                                        | Create an algorithm/IPO table, outlining the different queries that will make accessing and updating your PWA more user-friendly                                                                                                                                                                 |       |                                          |
| **Code remaining functionality**                                                                              | Using an agile development approach, build out the PWA user interface and functionality                                                                                                                                                                                                          |       |                                          |
| **Implement progressive web app architecture**                                                                | 1. Add icon sets                                                                                                                                                                                                                                                                                 |       |                                          |
|                                                                                                               | 2. Configure services                                                                                                                                                                                                                                                                            |       |                                          |
| **Test**                                                                                                      | 1. Prepare and complete 'User accessibility testing' document with test scenarios                                                                                                                                                                                                                |       |                                          |
|                                                                                                               | 2. Tools that can be used to support testing: W3C, Google Lighthouse                                                                                                                                                                                                                             |       |                                          |
| **Project Documentation**                                                                                     | Process diary / logbook                                                                                                                                                                                                                                                                          | ✅    | This README + commits                    |
|                                                                                                               | Storyboard                                                                                                                                                                                                                                                                                       |       |                                          |
|                                                                                                               | Directory structure                                                                                                                                                                                                                                                                              | ✅    | files.txt & folders.txt                  |
|                                                                                                               |                                                                                                                                                                                                                                                                                                  |       |                                          |
|                                                                                                               | User tests                                                                                                                                                                                                                                                                                       |       |                                          |
|                                                                                                               | Query examples and sample outputs                                                                                                                                                                                                                                                                |       |                                          |
|                                                                                                               | Database map                                                                                                                                                                                                                                                                                     | ✅    | [Database Diagram](#35-database-diagram) |
|                                                                                                               |                                                                                                                                                                                                                                                                                                  |       |                                          |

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

| Scenario ID    | Testing Type  | Description / Expected Result                                                                                                                      |
| :------------- | :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TS_FUNC_01** | Functional    | A new user can create an account with a username and password and is signed in immediately aftewards.                                              |
| **TS_FUNC_02** | Functional    | A card added to a binder with a chosen conditions is still there after a full page reload                                                          |
| **TS_VOL_01**  | Volume        | The Browse page renders against the full 21,432 card catalogue without freezing, dropping frames or causing a noticable impact on performance      |
| **TS_VOL_02**  | Volume        | A search that matches 230 cards only displays 60 with its results capped.                                                                          |
| **TS_UX_01**   | UX            | At the narrowest breakpoint for my project (540px, i believe) the layout should hold with no horizontal scrolling and no ugly overlapping elements |
| **TS_UX_02**   | UX            | A first time user completes sign-up, creates a binder and adds a card without needing to be told how                                               |
| **TS_A11Y_01** | Accessibility | Every interactive control in the 'add-card' process is reachable with Tab and Enter                                                                |
| **TS_A11Y_02** | Accessibility | Every card image has a meaningful alt text, with no filenames or empty strings                                                                     |

#### Exit Criteria

- **E1**: all 8 scenarios abovve have been excecuted and recorded regardless of if they passed or failed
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

### 4.4 Accessibility / Inclusivity Testing

### 4.5 Volume Testing

### 4.6 Functional Testing

### 4.7 Results and Remediation
