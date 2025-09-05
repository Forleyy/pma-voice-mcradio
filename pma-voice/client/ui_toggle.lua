-- Toggle HUD radio PMA-Voice (F7)
local hudVisible = true

RegisterCommand('sao_voiceradio_toggle', function()
    hudVisible = not hudVisible
    SendNUIMessage({ radioUiVisible = hudVisible })
end, false)

RegisterKeyMapping('sao_voiceradio_toggle', 'Afficher/masquer HUD radio', 'keyboard', 'F7')
