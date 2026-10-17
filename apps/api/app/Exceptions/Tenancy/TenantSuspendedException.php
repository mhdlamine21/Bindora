<?php

namespace App\Exceptions\Tenancy;

// organisation en periode de grace de suppression, decision actee au grill
// mappee vers 404 generique cote visiteur non authentifie, message precis
// cote membre deja authentifie de cette organisation
class TenantSuspendedException extends TenancyException
{
}
