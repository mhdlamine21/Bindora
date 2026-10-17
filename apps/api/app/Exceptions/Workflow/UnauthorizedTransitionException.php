<?php

namespace App\Exceptions\Workflow;

use Exception;

// la transition existe dans la table declarative mais le role de
// l utilisateur ne figure pas parmi les roles autorises pour celle-ci
class UnauthorizedTransitionException extends Exception
{
}
