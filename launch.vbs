Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "cmd /c cd /d ""C:\Users\andre\Documents\jarvis"" && npm run dev", 0, False
