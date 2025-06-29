@echo off
echo Adding Windows Firewall rule for Mobile DJ Server...
netsh advfirewall firewall add rule name="Mobile DJ Server Port 5000" dir=in action=allow protocol=TCP localport=5000
echo.
echo Firewall rule added successfully!
echo.
echo Now try connecting from your phone to: http://192.168.254.122:5000
echo.
pause