# Homify Desktop Application

A modern, cross-platform desktop application for property management built with Electron.

## Features

- 🏠 **Property Management**: Add, edit, and manage properties with detailed information
- 👥 **Tenant Management**: Track tenant information, lease dates, and contact details
- 📊 **Dashboard**: Real-time statistics and activity overview
- 📈 **Reports**: Generate financial and occupancy reports
- 💻 **Cross-Platform**: Works on Windows, macOS, and Linux
- 🎨 **Modern UI**: Beautiful, responsive interface with smooth animations

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup
1. Navigate to the desktop-app directory:
   ```bash
   cd desktop-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the application:
   ```bash
   npm start
   ```

## Development

### Running in Development Mode
```bash
npm run dev
```
This will start the app with developer tools enabled.

### Building for Production
```bash
npm run build
```

### Creating Distribution Packages
```bash
npm run dist
```

## Project Structure

```
desktop-app/
├── main.js          # Electron main process
├── index.html       # Main application UI
├── styles.css       # Application styles
├── script.js        # Application logic
├── package.json     # Dependencies and scripts
└── assets/          # Application icons and resources
```

## Usage

### Adding Properties
1. Click "Add Property" button or use Ctrl+N
2. Fill in property details:
   - Property name and type
   - Size, bedrooms, bathrooms
   - Address and rent information
   - Description
3. Click "Add Property" to save

### Managing Tenants
1. Click "Add Tenant" button
2. Fill in tenant information:
   - Personal details (name, email, phone)
   - Select property from available options
   - Set move-in and lease end dates
3. Click "Add Tenant" to save

### Navigation
- Use the top navigation to switch between sections:
  - **Dashboard**: Overview and quick actions
  - **Properties**: Property management
  - **Tenants**: Tenant management
  - **Reports**: Analytics and reporting

### Quick Actions
- **Add Property**: Quickly add new properties
- **Add Tenant**: Quickly add new tenants
- **Collect Rent**: Track rent payments (coming soon)
- **Maintenance**: Manage maintenance requests (coming soon)

## Features in Detail

### Dashboard
- Real-time statistics cards
- Quick action buttons
- Recent activity feed
- Property and tenant overview

### Property Management
- Add/edit/delete properties
- Property status tracking (available/occupied)
- Detailed property information
- Visual property cards

### Tenant Management
- Add/edit/delete tenants
- Tenant-property associations
- Lease date tracking
- Contact information management

### Reports
- Financial summaries
- Occupancy reports
- Maintenance tracking
- Export capabilities

## Keyboard Shortcuts

- `Ctrl+N` - Add new property
- `Ctrl+O` - Open file
- `Ctrl+Q` - Quit application
- `F11` - Toggle fullscreen
- `Ctrl+R` - Reload application

## Data Management

The application stores data locally in memory. For production use, consider integrating with a database or cloud storage solution.

### Export/Import
- Export data to JSON format
- Import previously exported data
- Backup and restore functionality

## Customization

### Themes
The application uses CSS custom properties for easy theming. Modify the color scheme in `styles.css`:

```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --background-color: #f8f9fa;
  --text-color: #333;
}
```

### Adding New Features
1. Add new sections to the navigation
2. Create corresponding HTML sections
3. Implement JavaScript functionality
4. Add appropriate styling

## Troubleshooting

### Common Issues

1. **Application won't start**
   - Ensure Node.js is installed
   - Run `npm install` to install dependencies
   - Check for any error messages in the console

2. **UI not loading properly**
   - Clear application cache
   - Restart the application
   - Check file paths and permissions

3. **Data not saving**
   - Application stores data in memory
   - Restart will reset all data
   - Use export feature to backup data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Upcoming Features
- [ ] Database integration
- [ ] Cloud synchronization
- [ ] Advanced reporting
- [ ] Maintenance tracking
- [ ] Rent collection system
- [ ] Document management
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Mobile companion app

### Version History
- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Enhanced UI and additional features (planned)
- **v1.2.0** - Database integration (planned)


