# Code Signing Configuration

## Windows Code Signing

### Option 1: Self-Signed Certificate (Development)
```bash
# Create self-signed certificate
New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=PrimeTask" -KeyUsage DigitalSignature -FriendlyName "PrimeTask Code Signing" -CertStoreLocation "Cert:\CurrentUser\My"

# Export to .p12 file
# Use Certificate Manager (certmgr.msc) to export with private key
```

### Option 2: Commercial Certificate (Production)
1. Purchase code signing certificate from CA (DigiCert, Sectigo, etc.)
2. Install certificate to Windows Certificate Store
3. Export as .p12 file with password

### Configuration
```json
// In package.json build.win section
"certificateFile": "certs/certificate.p12",
"certificatePassword": "your-password-here"
```

### Environment Variables (Recommended)
```bash
# Set these in GitHub Secrets or local environment
CSC_LINK=path/to/certificate.p12
CSC_KEY_PASSWORD=your-certificate-password
```

## macOS Code Signing

### Requirements
1. Apple Developer Account ($99/year)
2. Developer ID Application certificate
3. Developer ID Installer certificate (for pkg)

### Setup
```bash
# Install certificates in Keychain
# Download from Apple Developer Portal

# Set environment variables
export APPLE_ID=your-apple-id@email.com
export APPLE_ID_PASSWORD=app-specific-password
export APPLE_TEAM_ID=your-team-id
```

### Notarization
```json
// In package.json build.mac section
"hardenedRuntime": true,
"gatekeeperAssess": false,
"notarize": {
  "teamId": "YOUR_TEAM_ID"
}
```

## GitHub Actions Secrets

Add these secrets to your GitHub repository:

### Windows
- `WIN_CSC_LINK`: Base64 encoded .p12 certificate
- `WIN_CSC_KEY_PASSWORD`: Certificate password

### macOS
- `APPLE_ID`: Apple ID email
- `APPLE_ID_PASSWORD`: App-specific password
- `APPLE_TEAM_ID`: Developer team ID
- `MAC_CSC_LINK`: Base64 encoded .p12 certificate
- `MAC_CSC_KEY_PASSWORD`: Certificate password

## Without Code Signing (Quick Start)

For immediate distribution without certificates:

```json
// In package.json build section
"win": {
  "verifyUpdateCodeSignature": false
},
"mac": {
  "identity": null
}
```

**Note**: Unsigned apps will show security warnings to users.