# B-Studio
Balborinho Animation Production Tracker

Note: **latest version is inside folder "new"**. The version available in the main folder is older and as in kept only  for legacy issues. Will be replaced soon. 

# Quickstart Guide

Balborinho Animation Production Manager

B-Studio is a lightweight production management tool designed to organise and track 2D and 3D animation projects. It provides a visual overview of the production pipeline, from pre-production to final delivery, helping small teams and independent creators manage projects, assets, shots, tasks and responsibilities.

---

1. Getting started

Open B-Studio in your web browser.

On first launch, you will be asked to create an access password. Choose a password with at least eight characters and confirm it.

On subsequent visits, enter your password to unlock the application.

Important: Your data is encrypted and stored locally in your browser. If you lose your password, your data cannot be recovered. Export regular backups of your projects.

2. Dashboard

The Dashboard provides an overview of your production activity.

It displays:

- Total number of projects.
- Projects currently in progress.
- Completed projects.
- Number of registered users.
- Customisable quick links to external resources.

Use Edit quick links to add shortcuts to project folders, cloud storage, shared documents, production resources or other websites.

3. Projects

The Projects section is where you create and manage your animation productions.

Select New project and enter:

- Project name.
- Description.
- Asset production template (2D, 3D or custom).
- Shot animation template (2D, 3D or custom).
- Board background colour.

Projects can be marked as inactive when production is paused or completed. Inactive projects remain accessible in a separate section.

Each project has three complementary views:

Production board

The visual board organises production into five stages:

1. Pre-production – Ideas, story development and visual research.
2. Assets – Characters, environments, props and other production assets.
3. Production – Animation shots organised into sequences.
4. Post-production – Sound, music, editing and final adjustments.
5. Delivery – Distribution, archiving, trailers and festival submissions.

You can add, edit and delete cards, assets and shots. Each card can include a title, description, labels, checklist and assigned team members.

The board is horizontally scrollable and its background colour can be customised for each project.

Assets

Assets are managed separately from shots.

Create an asset for each character, environment, prop or other production element. Assets have their own production checklist, which can be customised.

The default checklists are:

- 2D: Design, Draw, Color, Rig.
- 3D: Design, Model, Shading, Rig.

You can assign team members to individual asset tasks and monitor their progress.

Shots

Shots are organised into sequences. Each sequence represents a group of related shots.

You can:

- Create, rename, reorder and delete empty sequences.
- Add, edit, delete and reorder shots.
- Assign shots to sequences.
- Define shot codes, descriptions and frame counts.
- Add custom labels and checklists.
- Assign multiple team members to a shot.

New shots automatically receive sequential codes within their sequence.

Default shot checklists:

- 2D: Layout, Animation, VFX, Render, SFX.
- 3D: Layout, Animation, VFX, Light, Render, SFX.

4. Task management

B-Studio uses five task statuses:

- N/A – Not applicable or not started.
- To Do – Pending.
- Doing – In progress.
- Review – Awaiting review.
- Done – Completed.

Click a task status to cycle through the available states.

Checklists can be expanded or collapsed to keep the board organised.

Cards, assets and shots can be marked as completed independently of their individual checklist items.

Progress indicators and statistics provide an overview of completed work.

5. Labels and team assignments

Labels help categorise production activities and identify different types of work.

Labels are displayed with automatically assigned colours, making it easier to distinguish tasks across the board.

You can assign one or more team members to cards, assets and shots, and assign individual users to specific checklist tasks.

Assigned users are represented by their avatars.

6. Users

The Users section allows you to manage your production team.

Each user profile can include:

- Name.
- Email address.
- Website or social media link.
- Emoji avatar.

B-Studio automatically tracks the number of tasks assigned to each user and how many have been completed.

You can edit or remove users at any time.

Removing a user clears their existing task assignments but does not delete the tasks themselves.

7. Templates

Templates allow you to customise production workflows.

B-Studio includes four editable default templates:

Template| Default tasks
Asset 2D| Design, Draw, Color, Rig
Asset 3D| Design, Model, Shading, Rig
Shot 2D| Layout, Animation, VFX, Render, SFX
Shot 3D| Layout, Animation, VFX, Light, Render, SFX

You can also create your own asset and shot templates.

Each custom template has a name and a checklist, with one task per line.

When creating a project, select the appropriate templates for assets and shots. You can also select a different template when creating an individual asset or shot.

Changes to templates can be used in new production items without requiring you to redesign the entire workflow.

8. Reports and printing

B-Studio provides production tables for a more detailed overview of your work.

The Shots table displays shots and their tasks in a matrix, including status and assigned users.

The Assets table provides the equivalent overview for assets and their production checklists.

Both views include progress statistics:

- Total shots or assets.
- Tasks to do.
- Tasks in progress.
- Tasks awaiting review.
- Completed tasks and completion percentage.

Use Print / PDF to print a project overview or save it as a PDF through your browser's print dialog.

9. Data management and backups

B-Studio automatically saves changes in the browser's local database.

You can also manually export and import your production data using JSON files.

Export JSON

Creates an encrypted JSON backup of your database. Keep this file somewhere safe.

Import JSON

Loads a previously exported B-Studio data file. You can choose between two options:

- Merge: Adds new items and updates matching items without deleting existing data.
- Replace all: Replaces the current database with the imported data.

When importing an encrypted backup, you will need its password.

Change password

Use this option to change the password used to protect your database. Choose a new password and confirm it.

Always keep a recent backup before importing or replacing data.

---

10. A suggested workflow

A typical animation production workflow could look like this:

1. Create a project and select the appropriate 2D or 3D templates.
2. Add the production team in the Users section.
3. Organise the initial work in Pre-production.
4. Create assets and track their design, modelling, drawing, colour and rigging tasks.
5. Create sequences and add shots to the production.
6. Assign tasks and update their status as work progresses.
7. Monitor production through the board and detailed tables.
8. Complete post-production and delivery tasks.
9. Export a JSON backup and generate a PDF production report.

---

B-Studio — Balborinho Animation Production Manager

A simple, open-source tool for organising animation production workflows.

Project repository: https://github.com/balborinho/B-Studio



 
