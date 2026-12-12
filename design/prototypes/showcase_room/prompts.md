# Showcase room: image prompts

Four prompts for the room picture, one per style ([front.md](../../../documentation/front.md) §3.2, issue #29). Each prompt is complete: copy it whole, from the first line to the last. The scene part is the same, word for word, in the four prompts, so the pictures differ by style only.

**How to use them**
- Attach two images, in this order: `design/inspirations/showcase_room/showcase_room_sketch_v2.png` (the layout), then the style model named above the prompt. Crop two of these models first: `lofi.png` to its illustration, without the YouTube texts, and `3D.png` to its right part, without the game menu.
- With a tool that takes text only (Figma `generate_image`), delete the first paragraph, the one that starts with "Two images are attached".
- Format: 16:9, for example 1920 × 1080, or the closest size the tool offers.
- Save each result in this folder, under the name given above its prompt.
- `old/lofi_old.png` and `old/3d_render_old.png` (Dec 12, Nano Banana 2.1) come from earlier versions of the sketch and of their prompt: their desk is different, and the 3D one looks like a modern render.
- Pixel art: image models draw pixels of uneven sizes. The result is cleaned up afterwards: shrunk to 480 × 270, cut down to its palette, then enlarged 4 times.
- If a picture misses an object or shows text, ask the tool to fix that one thing (for example "remove the titles on the DVD cases") rather than rewriting the prompt.

## 1. Pixel art

Style model: `design/inspirations/showcase_room/design/pixel_art.png`. Save as: `pixel_art.png`.

```text
Two images are attached. Image 1 is a pencil sketch of the room: follow its layout, its camera angle and the place of every object, but draw a finished picture, not a sketch. The subject of the painting and the view through the window are not in the sketch: add them as described below. The piece of furniture on the left is a fireplace, and the leaf-like shapes inside it are flames on logs. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The left wall and the back wall fill the whole picture up to its top edge: the ceiling is out of frame and never visible, so that we feel immersed in the room. The floor only takes the bottom fifth: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a thick patterned rug with a fringe, in warm reds and oranges. A black cat lies curled up on this rug, in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky. Warm string lights with small round bulbs hang around the window: in two soft curves along the curtain rod, then down both sides.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. On the desk, from left to right: a pot full of pencils at the back, close to the wall; a vintage typewriter with a sheet of paper, in front; a cup of hot tea with a thin wisp of steam, in front, right next to the typewriter; and a vintage table lamp with a warm glow, at the back, close to the wall. The lamp has a cream fabric shade with curved sides that widen toward the bottom, edged with a wavy golden fringe, on a thin straight cream pole with a small ribbed ball and a square ribbed foot. It has no visible cable, and its shade overlaps the bottom edge of the window. A vintage wooden desk chair stands at the left of the desk, without covering the typewriter.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor to about three quarters of the height of the picture, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a row of movie DVD cases: thin, flat plastic cases, all the same height, clearly different from the books. Fourth shelf: two small generic video game figurines and a late-1980s handheld game console standing upright: a thick light-grey rectangular case, taller than wide, with a small square greenish screen in a darker grey frame, a black cross-shaped direction pad on the lower left, two round dark-red buttons set at a slight angle on the lower right, two small slanted grey buttons below them, and a few diagonal speaker slots in the bottom right corner. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.
- On the floor at the bottom right, in front of the bookshelf: a second patterned rug in the same warm tones, partly cut by the edge of the picture.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two main warm lights: the low winter sun, whose rays are clearly visible as soft golden beams crossing the room from the window panes down to the floor, where they leave bright patches, and the orange glow of the fire at the bottom left, falling on the cat and its rug. The string lights and the desk lamp only add small warm glows.

Rules:
- One consistent camera angle for the whole room. No ceiling, no beams.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases are blank: no titles, and no scribbles that imitate writing. The console shows no logo and no name. The figurines are generic, not characters of a real brand.
- No people.

Style: pixel art. Crisp square pixels on one strict grid, as if drawn at 480 × 270 pixels and enlarged 4 times without smoothing. A small palette of about 16 to 20 warm colors, flat fills, no gradients, no anti-aliasing, no blur, light dithering at most. Dark plum outlines instead of black. Keep the perspective of the scene: not a flat front view. Draw the sun rays and the glow of the fire as flat bands and clusters of lighter pixels.
```

## 2. Lo-fi illustration

Style model: `design/inspirations/showcase_room/design/lofi.png`. Save as: `lofi.png`.

```text
Two images are attached. Image 1 is a pencil sketch of the room: follow its layout, its camera angle and the place of every object, but draw a finished picture, not a sketch. The subject of the painting and the view through the window are not in the sketch: add them as described below. The piece of furniture on the left is a fireplace, and the leaf-like shapes inside it are flames on logs. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The left wall and the back wall fill the whole picture up to its top edge: the ceiling is out of frame and never visible, so that we feel immersed in the room. The floor only takes the bottom fifth: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a thick patterned rug with a fringe, in warm reds and oranges. A black cat lies curled up on this rug, in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky. Warm string lights with small round bulbs hang around the window: in two soft curves along the curtain rod, then down both sides.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. On the desk, from left to right: a pot full of pencils at the back, close to the wall; a vintage typewriter with a sheet of paper, in front; a cup of hot tea with a thin wisp of steam, in front, right next to the typewriter; and a vintage table lamp with a warm glow, at the back, close to the wall. The lamp has a cream fabric shade with curved sides that widen toward the bottom, edged with a wavy golden fringe, on a thin straight cream pole with a small ribbed ball and a square ribbed foot. It has no visible cable, and its shade overlaps the bottom edge of the window. A vintage wooden desk chair stands at the left of the desk, without covering the typewriter.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor to about three quarters of the height of the picture, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a row of movie DVD cases: thin, flat plastic cases, all the same height, clearly different from the books. Fourth shelf: two small generic video game figurines and a late-1980s handheld game console standing upright: a thick light-grey rectangular case, taller than wide, with a small square greenish screen in a darker grey frame, a black cross-shaped direction pad on the lower left, two round dark-red buttons set at a slight angle on the lower right, two small slanted grey buttons below them, and a few diagonal speaker slots in the bottom right corner. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.
- On the floor at the bottom right, in front of the bookshelf: a second patterned rug in the same warm tones, partly cut by the edge of the picture.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two main warm lights: the low winter sun, whose rays are clearly visible as soft golden beams crossing the room from the window panes down to the floor, where they leave bright patches, and the orange glow of the fire at the bottom left, falling on the cat and its rug. The string lights and the desk lamp only add small warm glows.

Rules:
- One consistent camera angle for the whole room. No ceiling, no beams.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases are blank: no titles, and no scribbles that imitate writing. The console shows no logo and no name. The figurines are generic, not characters of a real brand.
- No people.

Style: a cozy lo-fi illustration, like the artwork of lo-fi music videos. A painted digital illustration with clean, simple shapes, soft gradients and a gentle glow around the lights. A lived-in, cozy room with a few potted plants, which hide none of the listed objects. It is a sunny winter afternoon, not night.
```

## 3. 3D render

Style model: `design/inspirations/showcase_room/design/3D.png`. Save as: `3d_render.png`.

```text
Two images are attached. Image 1 is a pencil sketch of the room: follow its layout, its camera angle and the place of every object, but draw a finished picture, not a sketch. The subject of the painting and the view through the window are not in the sketch: add them as described below. The piece of furniture on the left is a fireplace, and the leaf-like shapes inside it are flames on logs. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The left wall and the back wall fill the whole picture up to its top edge: the ceiling is out of frame and never visible, so that we feel immersed in the room. The floor only takes the bottom fifth: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a thick patterned rug with a fringe, in warm reds and oranges. A black cat lies curled up on this rug, in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky. Warm string lights with small round bulbs hang around the window: in two soft curves along the curtain rod, then down both sides.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. On the desk, from left to right: a pot full of pencils at the back, close to the wall; a vintage typewriter with a sheet of paper, in front; a cup of hot tea with a thin wisp of steam, in front, right next to the typewriter; and a vintage table lamp with a warm glow, at the back, close to the wall. The lamp has a cream fabric shade with curved sides that widen toward the bottom, edged with a wavy golden fringe, on a thin straight cream pole with a small ribbed ball and a square ribbed foot. It has no visible cable, and its shade overlaps the bottom edge of the window. A vintage wooden desk chair stands at the left of the desk, without covering the typewriter.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor to about three quarters of the height of the picture, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a row of movie DVD cases: thin, flat plastic cases, all the same height, clearly different from the books. Fourth shelf: two small generic video game figurines and a late-1980s handheld game console standing upright: a thick light-grey rectangular case, taller than wide, with a small square greenish screen in a darker grey frame, a black cross-shaped direction pad on the lower left, two round dark-red buttons set at a slight angle on the lower right, two small slanted grey buttons below them, and a few diagonal speaker slots in the bottom right corner. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.
- On the floor at the bottom right, in front of the bookshelf: a second patterned rug in the same warm tones, partly cut by the edge of the picture.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two main warm lights: the low winter sun, whose rays are clearly visible as soft golden beams crossing the room from the window panes down to the floor, where they leave bright patches, and the orange glow of the fire at the bottom left, falling on the cat and its rug. The string lights and the desk lamp only add small warm glows.

Rules:
- One consistent camera angle for the whole room. No ceiling, no beams.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases are blank: no titles, and no scribbles that imitate writing. The console shows no logo and no name. The figurines are generic, not characters of a real brand.
- No people.

Style: real-time 3D graphics from a PC video game of 2002, like a screenshot taken inside the game. Simple 3D models made of few polygons: round things (the cup, the lamp, the film reels, the candle, the Buddha, the cat) have angular outlines, with straight segments and flat faces you can notice. Every surface is covered with a small, low-resolution photo texture, slightly blurry and stretched: the wood grain, the wear and even some of the shadows are painted in the texture, and the pattern of the parquet and of the walls visibly repeats. Small details, such as the drawer handles, the book spines and the typewriter keys, are mostly painted on flat surfaces. Simple lighting of that time: plain matte materials, light and soft shadows baked into the surfaces, almost no reflections. The sun rays are flat, semi-transparent shapes with a faint dust texture, and the fire is a few flat flame images. It must not look like a modern render: no global illumination, no ray tracing, no realistic fur or fabric, no fine surface relief. It is not the modern "low poly" art style with plain flat colors either: the textures come from photos. No depth-of-field blur. Warm and sunny, never dark or grim.
```

## 4. Toy bricks

Style model: `design/inspirations/showcase_room/design/Lego.png`. Save as: `toy_bricks.png`.

```text
Two images are attached. Image 1 is a pencil sketch of the room: follow its layout, its camera angle and the place of every object, but draw a finished picture, not a sketch. The subject of the painting and the view through the window are not in the sketch: add them as described below. The piece of furniture on the left is a fireplace, and the leaf-like shapes inside it are flames on logs. Image 2 is a style reference only: take its way of drawing, not its subject, its layout or its colors.

Create a wide 16:9 landscape picture of a cozy living room.

Camera: one-point perspective, at standing eye height. We stand inside the room, facing the back wall. The back wall is seen straight on, the left wall recedes at an angle on the left, and the right wall is out of view. The left wall and the back wall fill the whole picture up to its top edge: the ceiling is out of frame and never visible, so that we feel immersed in the room. The floor only takes the bottom fifth: warm wooden parquet, its boards running toward the back wall.

Objects, from left to right:
- Left wall, upper half: a large impressionist landscape painting in a wooden frame, in landscape format, seen at an angle along the wall.
- Left wall, below the painting: a fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a thin stick of smoking incense, a small seated Buddha statue on a round base, and a lit candle.
- On the floor next to the fireplace: a thick patterned rug with a fringe, in warm reds and oranges. A black cat lies curled up on this rug, in the warmth of the fire.
- Back wall, upper left: three small framed photos in a loose group, two side by side and the third below the right one.
- Back wall, center right: a large window with two casement leaves, the handles in the middle, eight panes (four across, two high). A curtain rod runs across the top, with a single curtain gathered on the right. Through the panes: a calm lake with snowy mountains in the distance, under a clear winter sky. Warm string lights with small round bulbs hang around the window: in two soft curves along the curtain rod, then down both sides.
- Under the window, toward its left: a wooden desk with knee space on the left, a column of three drawers on the right and a row of drawers under the top. On the desk, from left to right: a pot full of pencils at the back, close to the wall; a vintage typewriter with a sheet of paper, in front; a cup of hot tea with a thin wisp of steam, in front, right next to the typewriter; and a vintage table lamp with a warm glow, at the back, close to the wall. The lamp has a cream fabric shade with curved sides that widen toward the bottom, edged with a wavy golden fringe, on a thin straight cream pole with a small ribbed ball and a square ribbed foot. It has no visible cable, and its shade overlaps the bottom edge of the window. A vintage wooden desk chair stands at the left of the desk, without covering the typewriter.
- Right of the desk: a hi-fi corner, with a turntable on top of a tall cabinet full of vinyl records, between two speakers on low stands.
- Right edge: a tall bookshelf facing us, from the floor to about three quarters of the height of the picture, with a potted flower on top. Top shelf and second shelf: full rows of books. Third shelf: a vintage film projector with two reels, a popcorn bucket and a row of movie DVD cases: thin, flat plastic cases, all the same height, clearly different from the books. Fourth shelf: two small generic video game figurines and a late-1980s handheld game console standing upright: a thick light-grey rectangular case, taller than wide, with a small square greenish screen in a darker grey frame, a black cross-shaped direction pad on the lower left, two round dark-red buttons set at a slight angle on the lower right, two small slanted grey buttons below them, and a few diagonal speaker slots in the bottom right corner. Bottom, at floor level: a wooden treasure chest with a domed lid and a lock.
- On the floor at the bottom right, in front of the bookshelf: a second patterned rug in the same warm tones, partly cut by the edge of the picture.

Mood and light: a really cozy, warm room for a winter cocooning afternoon. Warm palette: honey and walnut wood, amber, terracotta, deep red, cream and golden light. Cold blues only appear outside, in the winter view, which makes the inside feel even warmer. Two main warm lights: the low winter sun, whose rays are clearly visible as soft golden beams crossing the room from the window panes down to the floor, where they leave bright patches, and the orange glow of the fire at the bottom left, falling on the cat and its rug. The string lights and the desk lamp only add small warm glows.

Rules:
- One consistent camera angle for the whole room. No ceiling, no beams.
- Every object listed above is fully visible, clearly separated from its neighbors, with nothing in front of it. Each shelf of the bookshelf is clearly distinct.
- Keep the top-left and top-right corners calm, with none of the listed objects in them: interface elements will cover them.
- No text, letters, numbers, logos or brand names anywhere. Book spines and DVD cases are blank: no titles, and no scribbles that imitate writing. The console shows no logo and no name. The figurines are generic, not characters of a real brand.
- No people.

Style: everything is built from plastic toy construction bricks with round studs on top: the walls, the parquet, the furniture, the fire, the cat, the lake and the mountains. Shiny injection-molded plastic with visible seams between the bricks, like a photo of a detailed brick model under soft warm light, everything in focus. The bricks use the warm palette (tan, reddish brown, dark orange, dark red, cream, golden yellow) instead of bright primary colors. Plain studs with no logo. The figurines are simple generic toy figures.
```
