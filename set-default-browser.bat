@echo off
chcp 65001 >nul
echo Galaxy: регистрация браузера в Windows
set "EXE="
for %%f in ("%LOCALAPPDATA%\Galaxy\*.exe") do if /i not "%%~nxf"=="uninstall.exe" set "EXE=%%~f"
if not defined EXE set /p EXE=Не нашёл Galaxy. Перетащите сюда exe-файл Galaxy и нажмите Enter: 
set EXE=%EXE:"=%
set K=HKCU\Software\Clients\StartMenuInternet\Galaxy
reg add "%K%" /ve /d "Galaxy" /f >nul
reg add "%K%\Capabilities" /v ApplicationName /d "Galaxy" /f >nul
reg add "%K%\Capabilities" /v ApplicationDescription /d "Galaxy browser" /f >nul
reg add "%K%\Capabilities\URLAssociations" /v http /d "GalaxyURL" /f >nul
reg add "%K%\Capabilities\URLAssociations" /v https /d "GalaxyURL" /f >nul
reg add "%K%\Capabilities\FileAssociations" /v .html /d "GalaxyURL" /f >nul
reg add "%K%\Capabilities\FileAssociations" /v .htm /d "GalaxyURL" /f >nul
reg add "%K%\shell\open\command" /ve /d "\"%EXE%\"" /f >nul
reg add "HKCU\Software\RegisteredApplications" /v Galaxy /d "Software\Clients\StartMenuInternet\Galaxy\Capabilities" /f >nul
reg add "HKCU\Software\Classes\GalaxyURL" /ve /d "Galaxy URL" /f >nul
reg add "HKCU\Software\Classes\GalaxyURL" /v "URL Protocol" /d "" /f >nul
reg add "HKCU\Software\Classes\GalaxyURL\shell\open\command" /ve /d "\"%EXE%\" \"%%1\"" /f >nul
echo.
echo Готово. Сейчас откроются настройки Windows: Веб-браузер - выберите Galaxy.
start ms-settings:defaultapps
pause
