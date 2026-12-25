const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 680,
    frame: false,
    transparent: false,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  // فحص التحديثات تلقائياً من GitHub عند فتح البرنامج
  mainWindow.once('ready-to-show', () => {
    autoUpdater.checkForUpdatesAndNotify();
  });
}

// استقبال أوامر أزرار التصغير والتكبير والإغلاق
ipcMain.on('win-minimize', () => mainWindow.minimize());
ipcMain.on('win-maximize', () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('win-close', () => mainWindow.close());

// فتح نافذة اختيار الأغاني والفيديوهات من الكمبيوتر (أوفلاين)
ipcMain.handle('open-media-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Media Files', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'mp4', 'mkv', 'webm', 'avi'] }
    ]
  });
  return result.filePaths;
});

// إرسال إشعارات التحديث للواجهة
autoUpdater.on('update-available', () => {
  mainWindow.webContents.send('update-message', 'يوجد تحديث جديد متاح! جاري التحميل...');
});

autoUpdater.on('update-downloaded', () => {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'تحديث جديد متاح',
    message: 'تم تحميل التحديث الجديد لبرنامج MIDO. هل تريد إعادة التشغيل والتحديث الآن؟',
    buttons: ['تحديث الآن', 'لاحقاً']
  }).then((returnValue) => {
    if (returnValue.response === 0) {
      autoUpdater.quitAndInstall();
    }
  });
});

app.whenReady().then(createWindow);
