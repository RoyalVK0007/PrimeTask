; Custom NSIS installer script for PrimeTask

; Custom uninstaller function that runs after successful uninstall
Function un.onUninstSuccess
    ; Show feedback message
    MessageBox MB_YESNO|MB_ICONQUESTION "Thank you for using PrimeTask!$\r$\n$\r$\nWould you like to provide feedback to help us improve?" IDYES feedback IDNO done
    
    feedback:
        ; Open feedback page
        ExecShell "open" "https://github.com/royalvk0007/primetask/issues/new?assignees=&labels=feedback&template=feedback.md&title=Feedback%3A%20Why%20did%20you%20uninstall%20PrimeTask%3F"
        Goto done
    
    done:
FunctionEnd