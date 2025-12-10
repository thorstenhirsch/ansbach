# WalletConnect 403 Error Troubleshooting

## Problem
When trying to connect via WalletConnect, you get:
- "Invalid App Configuration" error
- HTTP 403 error to `cloud.reown.com` in browser network tab
- Request includes correct project ID but still fails

## Solution Steps

### 1. Check WalletConnect Cloud Dashboard Settings

Go to [https://cloud.reown.com/](https://cloud.reown.com/) (or [https://cloud.walletconnect.com/](https://cloud.walletconnect.com/)) and verify:

#### **Allowed Origins** (Most Common Issue)
In your project settings, add these to the "Allowed Origins" list:
- `http://localhost:3000` (for development)
- `http://localhost:3001` (if using different port)
- `https://your-domain.vercel.app` (your production domain)
- `https://ansbach.vercel.app` (your actual domain)

**Important**: 
- No trailing slashes
- Must include protocol (`http://` or `https://`)
- Must match exactly what appears in browser address bar
- Wildcards are NOT supported - add each origin separately

#### **Allowed Domains** (Bundle ID)
Some versions require this instead of or in addition to origins:
- `localhost` (for development)
- `your-domain.vercel.app` (for production)

#### **App Type**
- Make sure "App Type" is set to **"Web"** (not Mobile or Desktop)

### 2. Check Your .env.local Configuration

Make sure you have:
```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_actual_project_id_here
```

The project ID should be a UUID format like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

### 3. Verify Origin Detection

Open browser console when app loads - you should see:
```
🔗 WalletConnect origin: http://localhost:3000
```

This shows what origin will be sent to WalletConnect. **This MUST be in your allowed origins list**.

### 4. Clear Cache & Restart

After making changes:
1. Clear browser cache and localStorage
2. Restart dev server: `npm run dev`
3. Hard refresh browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### 5. Test Different Scenarios

Try connecting with:
- Development (`localhost:3000`)
- Production (Vercel URL)
- Both should work if both origins are whitelisted

## Common Mistakes

❌ **Wrong**: `https://ansbach.vercel.app/` (trailing slash)
✅ **Correct**: `https://ansbach.vercel.app`

❌ **Wrong**: `ansbach.vercel.app` (missing protocol)
✅ **Correct**: `https://ansbach.vercel.app`

❌ **Wrong**: `*.vercel.app` (wildcard not supported)
✅ **Correct**: Add each subdomain separately

❌ **Wrong**: Using old project ID from different project
✅ **Correct**: Create new project for this app

## Still Not Working?

1. Create a **new WalletConnect project** in the dashboard
2. Copy the new project ID to `.env.local`
3. Add origins BEFORE testing
4. Wait 1-2 minutes for changes to propagate
5. Check browser console for any additional error messages

## References
- [Reown/WalletConnect Cloud Dashboard](https://cloud.reown.com/)
- [WalletConnect Documentation](https://docs.reown.com/appkit/react/core/installation)
