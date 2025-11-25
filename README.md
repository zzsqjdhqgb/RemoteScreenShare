# Remote Screen Share to OBS

This application allows a remote computer to share its screen to a local Electron window, which can then be captured by OBS Studio.

## Prerequisites

- Node.js installed
- OBS Studio installed (for capturing the window)

## Installation

1. Open a terminal in this folder.
2. Install dependencies (using pnpm is recommended):
   ```bash
   npm install -g pnpm
   pnpm install
   ```

## Usage

1. Start the application:
   ```bash
   pnpm start
   ```
   - This will open a black window (the Receiver) and start a local web server.
   - The terminal will display the local IP address, e.g., `https://192.168.1.5:3000`.

2. **On the Remote Computer (Sender):**
   - Open a web browser (Chrome/Edge/Firefox).
   - Navigate to the URL shown in the terminal (e.g., `https://192.168.1.5:3000/sender.html`).
   - **Important:** You will see a "Not Secure" warning because of the self-signed certificate. Click **Advanced** -> **Proceed to... (unsafe)**.
   - Click **Start Sharing**.
   - Select the screen or window you want to share.

3. **On the Local Computer (Receiver):**
   - The black window should now show the shared screen.

4. **In OBS Studio:**
   - Add a new Source: **Window Capture**.
   - Select the window named **Remote Screen Receiver** (or similar).
   - You can now record or stream this input.

## Notes

- The receiver window is set to hide the mouse cursor and scrollbars for a clean feed.
- Ensure both computers are on the same local network.

## Credits

- App Icon provided by [Remix Icon](https://remixicon.com/), licensed under the [Apache License 2.0](https://github.com/Remix-Design/remixicon/blob/master/License).
