Put project images here, one folder per project slug, for example:

    public/projects/my-coach/cover.png      card picture (16:10 works best)
    public/projects/my-coach/screen-1.png   phone screenshots (about 9:19)

Then point to them in src/content/projects.ts:

    cover: "/projects/my-coach/cover.png",
    screens: ["/projects/my-coach/screen-1.png", "/projects/my-coach/screen-2.png"],
