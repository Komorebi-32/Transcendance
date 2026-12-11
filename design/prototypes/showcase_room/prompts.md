# Showcase room: image prompts

Four prompts for the room picture, one per style ([front.md](../../../documentation/front.md) §3.2, issue #29). Each prompt is complete: copy it whole, from the first line to the last. The scene part is the same, word for word, in the four prompts, so the pictures differ by style only.

**How to use them**
- Attach two images, in this order: `design/inspirations/showcase_room/showcase_room_draft.jpeg` (the layout), then the style model named above the prompt.
- With a tool that takes text only (Figma `generate_image`), delete the first paragraph, the one that starts with "Two images are attached".
- Format: 16:9, for example 1920 × 1080, or the closest size the tool offers.
- Save each result in this folder, under the name given above its prompt.
- Pixel art: image models draw pixels of uneven sizes. The result is cleaned up afterwards: shrunk to 480 × 270, cut down to its palette, then enlarged 4 times.
- If a picture misses an object or shows text, ask the tool to fix that one thing (for example "remove the titles on the DVD cases") rather than rewriting the prompt.

## 1. Pixel art

Style model: `design/inspirations/showcase_room/design/pixel_art.png`. Save as: `pixel_art.png`.

```text
Two images are attached. Image 1 is my pencil sketch of the room: follow its layout, its camera angle and the place of every object. Its handwritten notes are in French: they are instructions, never draw them. Where this text and the sketch differ, follow the text: the piece of furniture on the left is a fireplace (the leaf-like shapes on its front are flames), the shelves of the bookshelf are in a new order, and the black cat, the desk chair and the view through the window are new. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The ceiling is only a thin strip at the top. The floor fills the bottom third: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a black cat lying down in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. A vintage typewriter with a sheet of paper sits on the left of the desk. A vintage wooden desk chair stands at the left of the desk.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor almost to the ceiling, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a few movie DVD cases. Fourth shelf: two small generic video game figurines and a handheld game console. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two warm lights: low winter sun rays streaming through the window panes, crossing the room and leaving golden patches on the floor, and the orange glow of the fire at the bottom left, falling on the cat.

Rules:
- One consistent camera angle for the whole room.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases have no readable titles. The figurines and the console are generic, not characters or products of a real brand.
- No people.

Style: pixel art. Crisp square pixels on one strict grid, as if drawn at 480 × 270 pixels and enlarged 4 times without smoothing. A small palette of about 16 to 20 warm colors, flat fills, no gradients, no anti-aliasing, no blur, light dithering at most. Dark plum outlines instead of black. Keep the perspective of the scene: not a flat front view. Draw the sun rays and the glow of the fire as flat bands and clusters of lighter pixels.
```

## 2. Lo-fi illustration

Style model: `design/inspirations/showcase_room/design/lofi.png`. Save as: `lofi.png`.

```text
Two images are attached. Image 1 is my pencil sketch of the room: follow its layout, its camera angle and the place of every object. Its handwritten notes are in French: they are instructions, never draw them. Where this text and the sketch differ, follow the text: the piece of furniture on the left is a fireplace (the leaf-like shapes on its front are flames), the shelves of the bookshelf are in a new order, and the black cat, the desk chair and the view through the window are new. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The ceiling is only a thin strip at the top. The floor fills the bottom third: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a black cat lying down in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. A vintage typewriter with a sheet of paper sits on the left of the desk. A vintage wooden desk chair stands at the left of the desk.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor almost to the ceiling, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a few movie DVD cases. Fourth shelf: two small generic video game figurines and a handheld game console. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two warm lights: low winter sun rays streaming through the window panes, crossing the room and leaving golden patches on the floor, and the orange glow of the fire at the bottom left, falling on the cat.

Rules:
- One consistent camera angle for the whole room.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases have no readable titles. The figurines and the console are generic, not characters or products of a real brand.
- No people.

Style: a cozy lo-fi illustration, like the artwork of lo-fi music videos. A painted digital illustration with clean, simple shapes, soft gradients and a gentle glow around the lights. A lived-in, cozy clutter: warm string lights along the curtain rod, a few plants and a patterned rug on the parquet. None of it hides a listed object. It is a sunny winter afternoon, not night.
```

## 3. 3D render

Style model: `design/inspirations/showcase_room/design/3D.png`. Save as: `3d_render.png`.

```text
Two images are attached. Image 1 is my pencil sketch of the room: follow its layout, its camera angle and the place of every object. Its handwritten notes are in French: they are instructions, never draw them. Where this text and the sketch differ, follow the text: the piece of furniture on the left is a fireplace (the leaf-like shapes on its front are flames), the shelves of the bookshelf are in a new order, and the black cat, the desk chair and the view through the window are new. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The ceiling is only a thin strip at the top. The floor fills the bottom third: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a black cat lying down in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. A vintage typewriter with a sheet of paper sits on the left of the desk. A vintage wooden desk chair stands at the left of the desk.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor almost to the ceiling, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a few movie DVD cases. Fourth shelf: two small generic video game figurines and a handheld game console. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two warm lights: low winter sun rays streaming through the window panes, crossing the room and leaving golden patches on the floor, and the orange glow of the fire at the bottom left, falling on the cat.

Rules:
- One consistent camera angle for the whole room.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases have no readable titles. The figurines and the console are generic, not characters or products of a real brand.
- No people.

Style: a 3D render with warm, realistic materials, like a still from a modern video game: wood grain and worn varnish, brushed metal, glass, fabric, ceramic. Soft global illumination and volumetric light: visible beams of sunlight through the panes with dust floating in them, and the fire as a second, warmer light with soft shadows. Everything in sharp focus, no depth-of-field blur. Warm and sunny, never dark or grim.
```

## 4. Toy bricks

Style model: `design/inspirations/showcase_room/design/Lego.png`. Save as: `toy_bricks.png`.

```text
Two images are attached. Image 1 is my pencil sketch of the room: follow its layout, its camera angle and the place of every object. Its handwritten notes are in French: they are instructions, never draw them. Where this text and the sketch differ, follow the text: the piece of furniture on the left is a fireplace (the leaf-like shapes on its front are flames), the shelves of the bookshelf are in a new order, and the black cat, the desk chair and the view through the window are new. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The ceiling is only a thin strip at the top. The floor fills the bottom third: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a black cat lying down in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. A vintage typewriter with a sheet of paper sits on the left of the desk. A vintage wooden desk chair stands at the left of the desk.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor almost to the ceiling, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a few movie DVD cases. Fourth shelf: two small generic video game figurines and a handheld game console. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two warm lights: low winter sun rays streaming through the window panes, crossing the room and leaving golden patches on the floor, and the orange glow of the fire at the bottom left, falling on the cat.

Rules:
- One consistent camera angle for the whole room.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases have no readable titles. The figurines and the console are generic, not characters or products of a real brand.
- No people.

Style: everything is built from plastic toy construction bricks with round studs on top: the walls, the parquet, the furniture, the fire, the cat, the lake and the mountains. Shiny injection-molded plastic with visible seams between the bricks, like a photo of a detailed brick model under soft warm light, everything in focus. The bricks use the warm palette (tan, reddish brown, dark orange, dark red, cream, golden yellow) instead of bright primary colors. Plain studs with no logo. The figurines are simple generic toy figures.
```
