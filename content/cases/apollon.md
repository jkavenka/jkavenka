---
title: Apollon
year: 2020
order: 4
tags: [identity, ux research, app design]

# ---- Home card ----
card_description: "Designed an inspiring social network to share quality content and longreads."
card_background: "#221f23"
card_images:
  - src: cover-1.svg
    span: 1
  - src: cover-2.svg
    span: 2
    
# ---- Case page ----
hero_image: hero-apollon.avif     # cover image for the header panel (or just drop a `hero.jpg` in this case's folder)
hero_color: "#8991CA"    # placeholder tint = image average, hides the color→image swap
icon: icon.svg
description: "Apollon was an inspiring social network that sought to provide a way to share quality stories and build strong connections while minimising fakery and clutter that festers many of today's social media."
input: "Brand identity, web app design, marketing collateral"
results: "MVP designed in 2 months"

# ---- Page body ----
# `blocks` is an ordered list: text sections and screenshots appear in exactly
# the order you write them. A block with `body` is a text section; a block with
# `fig`/`features`/`image` is a screenshot. Consecutive text sections are grouped
# automatically. (You can still use `sections:` + `screenshots:` instead, but
# that always renders all text first, then all screenshots.)
blocks:
  - title: Brief
    marker: brief
    body: |
      The Apollon team dreamed up a social platform where creatives could showcase their work and receive support from their community.

      They aimed to create a web app that would work well for both media and editorial content, making it easy to create both short and long forms that looked great. They wanted it to have an inspiring vibe without being too much, so that creatives and communities felt a sense of ownership over the brand.
  - title: Discovery
    marker: eye
    body: |
      I sat with a dozen creative individuals, including photographers, writers, and professional chefs, to explore what drives them, the challenges they face, and how they share their work with their community.

      These conversations helped the project team reveal the highs and lows of the social networks and channels that creatives use to showcase their work.

      During workshops with the Apollon team we mapped key user flows for the MVP, wrote user stories, created the product backlog, and planned design & development sprints.
  - title: Identity
    marker: star
    body: |
      Together with my junior designer we worked our way through a thousand of tiny tweaks and finally settled on the logo, fonts, colours, icons & illustration style.

      The sincere and fiery brand personality was then injected into the Apollon design system.

  - fig: 1
    title: "Content-focused feed and user profile"
    features:
      - "Custom filters protect from infinite scrolling by focusing on what really matters;"
      - "Paid posts still feature a cover and details that invite to read on, unlike some competitor services;"
      - "Mobile menu sticks to the bottom edge mimicking native apps."
    image: fig-1.svg

  - title: Design
    marker: design
    body: |
      In two months, I created and prototyped the main functionality, along with all the priority features to be included once the MVP gains traction. Thanks to our agile approach, we were able to test and make adjustments on the go, which allowed us to incorporate key features like feed filters while deciding to simplify others, such as a more complex onboarding process.
  - title: Code
    marker: code
    body: |
      We implicated the developers into the design process very early on, which greatly sped up and facilitated the development.

      In the end, Apollon MVP got 20K+ subscriptions in the first few weeks after launch!

  - fig: 2
    title: "Easy search and flexible publications"
    features:
      - "Quick filters by category and location;"
      - "The post grid adapts to content height to break monotony;"
      - "The layout and preset styles adapt to short posts and longer editorial forms."
    image: fig-2.svg

  - fig: 3
    title: "Creating a new article"
    features:
      - "Article layout allows for images, videos, attachments, citations, and 4 heading levels;"
      - "Grid layout changes automatically based on the number of media files added;"
      - "Continuous saving increased development efforts, but greatly improved the experience;"
      - "Preview article content here based on a real article by Stephen Fry ♡"
    image: fig-3.svg
---
