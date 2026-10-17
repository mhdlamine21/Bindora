<?php

namespace App\Exceptions\Tenancy;

use Exception;

// classe de base commune, permet un catch generique dans le handler global
// tout en gardant des exceptions filles distinctes pour des tests precis
abstract class TenancyException extends Exception
{
}
