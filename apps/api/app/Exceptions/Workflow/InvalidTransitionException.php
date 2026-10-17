<?php

namespace App\Exceptions\Workflow;

use Exception;

// la transition demandee n existe pas dans la table declarative de
// contentworkflow, distincte de unauthorizedtransitionexception pour
// des tests precis
class InvalidTransitionException extends Exception
{
}
