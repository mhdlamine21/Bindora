<?php

namespace App\Exceptions\Tenancy;

// sous domaine inconnu, ou aucune organisation active en session
// mappee vers une reponse 404 generique cote visiteur non authentifie
class TenantNotResolvedException extends TenancyException
{
}
