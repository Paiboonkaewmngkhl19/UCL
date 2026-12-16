# PLAY Prototype Board

React and Vite prototype for usability testing. See [design.md](design.md) for the TV and Mobile wireframe specifications.

## Run locally

```sh
npm ci
npm run dev
```

- [Full board](http://127.0.0.1:5173/)
- [TV and Mobile wireframes only](http://127.0.0.1:5173/?view=wireframe)
- [Open Mobile Sports directly](http://127.0.0.1:5173/?view=wireframe&device=mobile&flow=sports&screen=sports-main)

The wireframe view shows Home and Sports with both device selectors, IA and Share. Its package shortcuts open the lo-fi Package / Offer / Points screen. The full board also includes the purchase and activation demos. Both views use one build. The wireframe URL limits what the board displays and is public if the deployment is public.

## Publish or update

Connect the GitHub repository to the hosting project if it is not connected already. For a Vite deployment, use `npm ci` to install, `npm run build` to build, and `dist` as the output directory. Keep using the same production domain after updates.

Share the production root followed by `/?view=wireframe` for the wireframe board. Use **Share** in the board for a link to a flow or screen. Commit and push changes to the production branch to update the same URLs. The repository contains source files, a lockfile, and mock assets. Generated output, local environment files and hosting metadata are ignored.
