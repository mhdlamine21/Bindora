<?php

namespace App\Exceptions\Tenancy;

// utilisateur authentifie mais absent de l organisation resolue
// mappee vers une reponse 403
class TenantMembershipException extends TenancyException
{
}
