# Museum of Unfinished Things

An after-hours museum for three fictional unfinished ideas. Open an exhibit to revive it, place it on the curator’s table, or let it rest. Put two exhibits on the table to get a small, editable experiment that carries a contribution from each object.

## Run locally

From this directory, serve the files with any static web server. With Python installed, use:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. There is no build step, account or runtime service. The suggestion text is authored. Saves and resting state stay in the current browser. Export writes a plain-text file.

## Try the museum

1. Open **Radio for the Rain** and place it on the curator’s table.
2. Use **Back to exhibits**, open **The Map of Almosts**, and place it on the table.
3. Combine the exhibits to open **A detour you can hear**. Read both source notes, edit the result and save.
4. Reload, open **Notebook**, reopen the experiment and export it.

The gallery uses native buttons and modal dialogs. It adapts to narrow layouts and honors the device’s reduced-motion preference.

The exhibit stories, experiments and object illustrations were made for this project. The room background was generated for the project with OpenAI image generation. No runtime generative model is used.
