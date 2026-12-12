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
