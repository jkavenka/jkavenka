---
title: Mercury
year: 2019-2020
order: 6
tags: [app design, prototyping, team management]

# ---- Home card ----
card_description: "An internal quotation app for a major logistics company."
card_background: "#1a1a1f"
card_images:
  - src: cover-1.avif
    span: 2
    outline: "#B3B3B3"
  - src: cover-2.avif
    span: 1

# ---- Case page (draft — replace the copy below with your own) ----
hero_image: hero-mercury.avif
hero_color: "#B3B3B3"    # placeholder tint = image average, hides the color→image swap
icon: icon.svg
hero_text_color: "var(--text-primary)"
description: "An internal collaborative web app replacing complex Excel files used to calculate costs of logistics services."
input: "Multi-user app design, prototyping, dev team management"
results: "Calculation efficiency up 300% and manual error rate down x2 times"
# live_url: "https://example.com"   # optional — adds a "See live" link in the hero

blocks:
  - title: Brief
    marker: brief
    body: |
      Quotation managers at a major logistics company had to juggle multiple Excel files to calculate the cost of services for their clients. New hires had a hard time learning to navigate the spreadsheets and intricate calculation rules.

      The company engaged us to develop an internal web app aimed at reducing managers' time and effort required to create and validate quotations. Additionally, the app would enhance the management of data updates across the organisation, ensuring that all stakeholders had a unified view of ongoing projects at both the platform and company levels.
      
      Be easy to use and require minimal training despite the complex logic behind the scenes.

  - title: User flows
    marker: flow
    body: |
      My first step was to break down the quotation process and examine it piece by piece: data, user roles, actions, interactions. To do that I led several workshops with the client stakeholders where we mapped as-is and to-be user flows with the help of lo-fi mockups.
      
      As a result, I compiled a document with functional requirements and actual formulas accompanying each user story. This helped immensely to structure the data because there wasn’t a single person at the client’s company at the time who could explain how the entire process worked from receiving a request to closing a project.

  - fig: 1
    title: "Excel replaced with clean dashboards"
    features:
      - "Widget-based approach helped build custom dashboards with flexible cards;"
      - "Colour-coded inputs to differentiate between manual input and editable precalculated values;"
      - "Adding photos to equipment names greatly facilitated recognition over recall."
    image: fig-1.avif

  - title: Prototyping
    marker: design
    body: |
      In order to better document and user test the functionality before building it I created a fully-interactive prototype for the whole quoting process, storage and handling service setup, and inventory management. 

      I used ProtoPie to make the prototypes feel real, which really helped during testing since the managers expected the calculations to be spot-on with their inputs. It was great to hear a user say during a test, “Wow, I thought this was a real app! When's it going to launch?”

  - fig: 2
    title: "Replacing Excel"
    features:
      - "We made heavy use of progressive disclosure, in-built checks, default values, auto-suggestions — things unavailable in Excel and greatly improving the experience;"
      - "And designed a mobile app for top managers as well."
    image: fig-2.avif

  - title: Implementation
    marker: code
    body: |
      During the implementation stage I managed the development team, provided them with design support, and communicated our progress to the client.
      
      Replacing Excel with an app meant process changes, and change always meets some resistance. However, the app received positive feedback from quotation managers who found it easy to use. According to tests, efficiency was up 300% compared to Excel while manual error rate went down x2 times.
