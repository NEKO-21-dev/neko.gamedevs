extends CharacterBody3D
## The player: walks left and right, jumps, and swings arms and legs.

const SPEED := 6.0
const ACCELERATION := 45.0
const JUMP_SPEED := 11.5
const GRAVITY := 24.0
const TURN_SPEED := 14.0
## Turned slightly towards the camera, so you can see the face.
const FACE_RIGHT := -0.35
const FACE_LEFT := -PI + 0.35

@onready var model: Node3D = $Model
@onready var start := global_position

var facing := FACE_RIGHT
var stride := 0.0


func _ready() -> void:
	model.rotation.y = facing


func _physics_process(delta: float) -> void:
	var direction := Input.get_axis("move_left", "move_right")
	velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	elif Input.is_action_just_pressed("jump"):
		velocity.y = JUMP_SPEED
	move_and_slide()

	if direction != 0.0:
		facing = FACE_RIGHT if direction > 0.0 else FACE_LEFT
	animate(delta)

	if global_position.y < -12.0: # fell off the edge: go back to the start
		global_position = start
		velocity = Vector3.ZERO
		reset_physics_interpolation()


func animate(delta: float) -> void:
	model.rotation.y = lerpf(model.rotation.y, facing, minf(TURN_SPEED * delta, 1.0))
	var swing := 0.0
	if not is_on_floor():
		swing = 0.6
	elif absf(velocity.x) > 0.2:
		stride += absf(velocity.x) * delta * 2.2
		swing = sin(stride) * 0.75
	var blend := minf(18.0 * delta, 1.0)
	for limb: Array in [[$Model/LegNear, 1.0], [$Model/LegFar, -1.0], [$Model/ArmNear, -0.8], [$Model/ArmFar, 0.8]]:
		limb[0].rotation.z = lerpf(limb[0].rotation.z, swing * limb[1], blend)
